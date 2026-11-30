import test from "node:test";
import assert from "node:assert/strict";
import {
  getGovernanceAnnouncementDeleteScope,
  getGovernanceAnnouncementScope,
} from "../utils/admin/governanceAnnouncementScope.js";

test("college admins can delete only announcements for their own college", () => {
  assert.deepEqual(
    getGovernanceAnnouncementDeleteScope({
      is_super_admin: false,
      college: "CCS",
    }),
    {
      sql: " AND visibility_scope = 'college' AND LOWER(college) = LOWER(?)",
      params: ["CCS"],
    },
  );
});

test("only the Super Admin has no college restriction when deleting announcements", () => {
  assert.deepEqual(
    getGovernanceAnnouncementDeleteScope({
      is_super_admin: true,
      college: null,
    }),
    { sql: "", params: [] },
  );
});

test("the Super Admin can edit and delete announcements across colleges", () => {
  const superAdminScope = getGovernanceAnnouncementScope({
    is_super_admin: true,
    college: null,
  });

  assert.deepEqual(superAdminScope, { sql: "", params: [] });
  assert.deepEqual(
    getGovernanceAnnouncementDeleteScope({
      is_super_admin: true,
      college: null,
    }),
    superAdminScope,
  );
});
