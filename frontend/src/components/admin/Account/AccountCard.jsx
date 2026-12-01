import { useState } from "react";
import DirectoryCardGrid from "../../common/DirectoryCardGrid";
import AccountInfo from "./AccountInfo";

/**
 * Responsive card gallery displaying officer (Account) records.
 */
export default function AccountCard({
  accounts = [],
  canEdit = false,
  canDelete = false,
  onEdit,
  onDelete,
}) {
  const [selectedOfficer, setSelectedOfficer] = useState(null);
  const [infoOpen, setInfoOpen] = useState(false);

  return (
    <>
      <DirectoryCardGrid
        items={accounts}
        getKey={(account) => `officer-${account.officer_id ?? account.student_id}`}
        getAccentColor={(_account, theme) => theme.palette.primary.main}
        getSubtitle={(account) => account.student_number || "No student number"}
        getChip={(account, theme) => ({
          label: account.position || "Officer",
          color: theme.palette.success.main,
          backgroundColor:
            theme.palette.mode === "dark" ? "rgba(34, 197, 94, 0.16)" : "#dcfce7",
        })}
        getSecondaryLine={(account) => {
          if (account.room_name) return `Room: ${account.room_name}`;
          return account.year && account.section
            ? `Year ${account.year} - ${account.section}`
            : account.course || "";
        }}
        canEdit={canEdit}
        canDelete={canDelete}
        onViewDetails={(account) => {
          setSelectedOfficer(account);
          setInfoOpen(true);
        }}
        onEdit={onEdit}
        onDelete={onDelete}
      />

      <AccountInfo
        open={infoOpen}
        handleClose={() => setInfoOpen(false)}
        selectedAccount={selectedOfficer}
      />
    </>
  );
}
