import { getAdminRoomCollegeFilter } from "./adminScope.js";

export async function clearOrphanedOfficerStatus(connection, officerIds) {
  const memberIds = [
    ...new Set(
      officerIds
        .map(Number)
        .filter((memberId) => Number.isSafeInteger(memberId) && memberId > 0),
    ),
  ];
  if (!memberIds.length) return;

  await connection.query(
    `UPDATE student s
        SET position = 'Student', role = NULL,
            can_add = 0, can_edit = 0,
            can_delete = 0, can_moderate = 0
      WHERE s.student_id IN (?)
        AND NOT EXISTS (
          SELECT 1 FROM room_member rm
           WHERE rm.member_id = s.student_id
             AND rm.member_type = 'officer'
        )`,
    [memberIds],
  );
}

/**
 * Ensures an officer account holds an active room_member officer row so login
 * preserves officer access and room governance permissions immediately work.
 */
export async function assignOfficerRoomMembership(
  connection,
  req,
  {
    roomId,
    studentId,
    position,
    previousRoomId = null,
    confirmReplace = false,
  },
) {
  const numericRoomId = Number(roomId);
  if (!Number.isSafeInteger(numericRoomId) || numericRoomId < 1) {
    return { status: 400, message: "Please select a valid room for this officer." };
  }

  const roomFilter = getAdminRoomCollegeFilter(req, "r.college");
  const [rooms] = await connection.query(
    `SELECT r.room_id, r.room_name
       FROM room r
      WHERE r.room_id = ?${roomFilter.sql}
      LIMIT 1 FOR UPDATE`,
    [numericRoomId, ...roomFilter.params],
  );
  if (!rooms.length) {
    return { status: 404, message: "Selected room not found." };
  }

  const cleanPosition = String(position ?? "").trim();
  const [duplicates] = await connection.query(
    `SELECT rm.member_id
       FROM room_member rm
      WHERE rm.room_id = ? AND rm.member_type = 'officer'
        AND LOWER(TRIM(rm.position)) = LOWER(TRIM(?)) AND rm.member_id <> ?
      LIMIT 1 FOR UPDATE`,
    [numericRoomId, cleanPosition, studentId],
  );

  if (duplicates.length && !confirmReplace) {
    return {
      status: 409,
      message: `There is already a ${cleanPosition} in ${rooms[0].room_name}. Confirm to replace that officer.`,
      requiresConfirmation: true,
    };
  }

  if (duplicates.length) {
    const previousHolderId = duplicates[0].member_id;
    await connection.query(
      `UPDATE room_member
          SET member_type = 'student', position = 'Student'
        WHERE room_id = ? AND member_id = ? AND member_type = 'officer'`,
      [numericRoomId, previousHolderId],
    );
    await clearOrphanedOfficerStatus(connection, [previousHolderId]);
  }

  await connection.query(
    `INSERT INTO room_member (room_id, member_type, member_id, position)
     VALUES (?, 'officer', ?, ?)
     ON DUPLICATE KEY UPDATE
       member_type = 'officer',
       position = VALUES(position)`,
    [numericRoomId, studentId, cleanPosition],
  );

  const numericPreviousRoomId = Number(previousRoomId);
  if (
    Number.isSafeInteger(numericPreviousRoomId) &&
    numericPreviousRoomId > 0 &&
    numericPreviousRoomId !== numericRoomId
  ) {
    await connection.query(
      `UPDATE room_member
          SET member_type = 'student', position = 'Student'
        WHERE room_id = ? AND member_id = ? AND member_type = 'officer'`,
      [numericPreviousRoomId, studentId],
    );
  }

  return { ok: true, room: rooms[0] };
}
