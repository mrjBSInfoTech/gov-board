import test from "node:test";
import assert from "node:assert/strict";
import {
  assignOfficerRoomMembership,
  clearOrphanedOfficerStatus,
} from "../utils/shared/roomOfficerAccess.js";

test("deleting a room clears account-wide status without an officer membership elsewhere", async () => {
  const students = new Map([
    [101, { position: "Mayor", role: "officer", can_edit: 1 }],
    [202, { position: "Secretary", role: "officer", can_edit: 1 }],
    [303, { position: "Treasurer", role: "officer", can_edit: 1 }],
  ]);
  const remainingMemberships = [
    { room_id: 20, member_id: 202, member_type: "officer" },
    { room_id: 30, member_id: 303, member_type: "student" },
  ];
  const connection = {
    query: async (sql, [memberIds]) => {
      assert.match(sql, /s\.student_id IN \(\?\)/);
      assert.match(sql, /NOT EXISTS/);
      for (const memberId of memberIds) {
        const hasOtherOfficerRoom = remainingMemberships.some(
          (membership) =>
            membership.member_id === memberId &&
            membership.member_type === "officer",
        );
        if (!hasOtherOfficerRoom) {
          students.set(memberId, {
            position: "Student",
            role: null,
            can_add: 0,
            can_edit: 0,
            can_delete: 0,
            can_moderate: 0,
          });
        }
      }
    },
  };

  await clearOrphanedOfficerStatus(connection, [101, 202, 303, 101, "bad"]);

  assert.deepEqual(students.get(101), {
    position: "Student",
    role: null,
    can_add: 0,
    can_edit: 0,
    can_delete: 0,
    can_moderate: 0,
  });
  assert.equal(students.get(202).role, "officer");
  assert.equal(students.get(303).role, null);
});

test("no room officer IDs means no account-wide role update", async () => {
  let queryCount = 0;
  await clearOrphanedOfficerStatus(
    { query: async () => queryCount++ },
    [],
  );
  assert.equal(queryCount, 0);
});

test("assignOfficerRoomMembership validates room, prevents unintended duplicate positions, and upserts room_member", async () => {
  const adminReq = { user: { is_super_admin: true } };

  const invalidResult = await assignOfficerRoomMembership(
    { query: async () => [] },
    adminReq,
    { roomId: null, studentId: 10, position: "Mayor" },
  );
  assert.equal(invalidResult.status, 400);

  const missingRoomResult = await assignOfficerRoomMembership(
    { query: async () => [[]] },
    adminReq,
    { roomId: 99, studentId: 10, position: "Mayor" },
  );
  assert.equal(missingRoomResult.status, 404);

  const queries = [];
  const conflictConnection = {
    query: async (sql, params) => {
      queries.push({ sql, params });
      if (sql.includes("FROM room r")) {
        return [[{ room_id: 5, room_name: "BSIT 3A" }]];
      }
      if (sql.includes("FROM room_member rm")) {
        return [[{ member_id: 22 }]];
      }
      return [{ affectedRows: 1 }];
    },
  };

  const conflictResult = await assignOfficerRoomMembership(
    conflictConnection,
    adminReq,
    { roomId: 5, studentId: 10, position: "Mayor", confirmReplace: false },
  );
  assert.equal(conflictResult.status, 409);
  assert.equal(conflictResult.requiresConfirmation, true);

  queries.length = 0;
  const replaceResult = await assignOfficerRoomMembership(
    conflictConnection,
    adminReq,
    {
      roomId: 5,
      studentId: 10,
      position: "Mayor",
      previousRoomId: 4,
      confirmReplace: true,
    },
  );
  assert.equal(replaceResult.ok, true);
  assert.equal(replaceResult.room.room_name, "BSIT 3A");
  assert.ok(queries.some((entry) => entry.sql.includes("INSERT INTO room_member")));
  assert.ok(queries.some((entry) => entry.sql.includes("UPDATE room_member")));
  assert.ok(queries.some((entry) => entry.sql.includes("UPDATE student s")));
});
