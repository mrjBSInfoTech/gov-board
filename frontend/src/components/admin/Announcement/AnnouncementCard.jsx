import { useId, useState } from "react";
import {
  Box,
  ButtonBase,
  Card,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Link as MuiLink,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import LaunchIcon from "@mui/icons-material/Launch";
import { API_BASE_URL } from "../../../api/apiBaseURL";
import { getAnnouncementImages } from "../../../utils/announcementImages";
import {
  formatAnnouncementBodyHtml,
  stripAnnouncementHtml,
} from "../../../utils/announcementFormat";

/**
 * Displays a governance announcement card with scope label, rich body, media previews, and details dialog.
 */
function AnnouncementCard({ announcement, onEdit, onDelete, actionsDisabled = false }) {
  const dialogTitleId = useId();
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);

  if (!announcement) return null;

  const imageNames = getAnnouncementImages(announcement);
  const imageBaseUrl =
    announcement.room_id && announcement.source_type !== "governance"
      ? `${API_BASE_URL}/uploads/officer/uploadAnnouncement`
      : `${API_BASE_URL}/uploads/admin/governanceAnnouncement`;

  const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const scopeLabel =
    announcement.visibility_scope === "global"
      ? "Every college"
      : announcement.college || "College";

  const announcementLink = announcement.link
    ? announcement.link.startsWith("http")
      ? announcement.link
      : `https://${announcement.link}`
    : null;
  const plainBody = stripAnnouncementHtml(announcement.announcement_body);
  const formattedBodyHtml = formatAnnouncementBodyHtml(
    announcement.announcement_body,
  );
  const announcementPreview =
    announcement.title?.trim() ||
    plainBody.replace(/\s+/g, " ").trim().slice(0, 80) ||
    "Announcement details";

  const closeDetails = () => {
    setDetailsOpen(false);
    setPreviewImage(null);
  };

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 3,
        bgcolor: "background.paper",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "0 8px 20px rgba(3, 10, 15, 0.08)",
        transition: "all 0.25s ease",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: "0 14px 28px rgba(3, 10, 15, 0.14)",
          borderColor: "primary.light",
        },
        position: "relative",
        overflow: "hidden",
        cursor: "pointer",
      }}
    >
      <ButtonBase
        aria-label={`Open announcement: ${announcementPreview}`}
        onClick={() => setDetailsOpen(true)}
        sx={{
          position: "absolute",
          inset: 0,
          zIndex: 0,
          width: "100%",
          height: "100%",
          borderRadius: 3,
          "&.Mui-focusVisible": {
            outline: "3px solid",
            outlineColor: "primary.main",
            outlineOffset: -3,
          },
        }}
      />
      <Box
        sx={{
          position: "relative",
          zIndex: 1,
          p: { xs: 2, sm: 3 },
          pointerEvents: "none",
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 1,
            mb: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
            <Chip
              size="small"
              label={scopeLabel}
              color={announcement.visibility_scope === "global" ? "primary" : "default"}
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ fontWeight: 600, letterSpacing: 0.4 }}
            >
              {formatDate(announcement.date_created)}
            </Typography>
          </Box>

          {(onEdit || onDelete) && (
            <Box sx={{ display: "flex", gap: 1, pointerEvents: "auto" }}>
              {onEdit && (
                <Tooltip title="Edit announcement">
                  <span>
                    <IconButton
                      size="small"
                      aria-label="Edit announcement"
                      disabled={actionsDisabled}
                      onClick={() => onEdit(announcement)}
                      sx={{
                        bgcolor: "action.hover",
                        color: "primary.main",
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              )}
              {onDelete && (
                <Tooltip title="Delete announcement">
                  <span>
                    <IconButton
                      size="small"
                      aria-label="Delete announcement"
                      disabled={actionsDisabled}
                      onClick={() => onDelete(announcement)}
                      sx={{
                        bgcolor: "action.hover",
                        color: "error.main",
                        border: "1px solid",
                        borderColor: "divider",
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </span>
                </Tooltip>
              )}
            </Box>
          )}
        </Box>

        {announcement.title && (
          <Typography
            component="h3"
            variant="h6"
            sx={{
              m: 0,
              mb: 1,
              fontWeight: 700,
              color: "text.primary",
              overflowWrap: "anywhere",
            }}
          >
            {announcement.title}
          </Typography>
        )}

        <Box
          sx={{
            m: 0,
            overflowWrap: "anywhere",
            color: "text.primary",
            fontSize: "1rem",
            lineHeight: 1.65,
            fontWeight: 400,
            mb: imageNames.length ? 2.5 : announcement.link ? 2 : 0,
            "& p": { m: 0, mb: 1 },
            "& p:last-child": { mb: 0 },
            "& ul, & ol": { pl: 3, my: 0.75 },
          }}
          dangerouslySetInnerHTML={{ __html: formattedBodyHtml }}
        />

        {announcement.link && (
          <MuiLink
            href={announcementLink}
            target="_blank"
            rel="noopener noreferrer"
            underline="none"
            sx={{
              display: "inline-flex",
              pointerEvents: "auto",
              alignItems: "center",
              gap: 1,
              px: 2.5,
              py: 0.85,
              borderRadius: 8,
              bgcolor: "rgba(45, 212, 191, 0.12)",
              color: "primary.main",
              fontWeight: 600,
              fontSize: "0.875rem",
              mb: imageNames.length ? 2.5 : 0,
              overflowWrap: "anywhere",
              "&:hover": {
                bgcolor: "rgba(45, 212, 191, 0.2)",
              },
            }}
          >
            {announcement.link} <LaunchIcon sx={{ fontSize: 16, flexShrink: 0 }} />
          </MuiLink>
        )}

        {imageNames.length > 0 && (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 1.5,
              mt: 1,
            }}
          >
            {imageNames.map((image) => (
              <Box
                key={image}
                component="img"
                src={`${imageBaseUrl}/${encodeURIComponent(image)}`}
                alt="Announcement attachment"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
                sx={{
                  width: "100%",
                  maxHeight: 360,
                  minHeight: 120,
                  objectFit: "cover",
                  borderRadius: 2,
                  boxShadow: "0 4px 12px rgba(3, 10, 15, 0.14)",
                }}
              />
            ))}
          </Box>
        )}
      </Box>

      <Dialog
        open={detailsOpen}
        onClose={closeDetails}
        fullWidth={!previewImage}
        maxWidth={previewImage ? false : "md"}
        fullScreen={Boolean(previewImage)}
        aria-labelledby={dialogTitleId}
        PaperProps={{ sx: { borderRadius: previewImage ? 0 : 3 } }}
      >
        {previewImage ? (
          <>
            <DialogTitle
              id={dialogTitleId}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <ButtonBase
                onClick={() => setPreviewImage(null)}
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 1,
                  minHeight: 44,
                  borderRadius: 1,
                  px: 1,
                }}
              >
                <ArrowBackIcon />
                <Typography component="span" fontWeight={600}>
                  Back to announcement
                </Typography>
              </ButtonBase>
              <IconButton onClick={closeDetails} aria-label="Close announcement">
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent
              sx={{
                display: "grid",
                placeItems: "center",
                minHeight: 0,
                p: { xs: 1, sm: 3 },
                bgcolor: "background.default",
              }}
            >
              <Box
                component="img"
                src={previewImage.url}
                alt={previewImage.name}
                sx={{
                  display: "block",
                  maxWidth: "100%",
                  maxHeight: "calc(100dvh - 100px)",
                  objectFit: "contain",
                }}
              />
            </DialogContent>
          </>
        ) : (
          <>
            <DialogTitle
              id={dialogTitleId}
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 2,
              }}
            >
              <Box>
                <Typography component="h2" variant="h6" fontWeight={700} color="text.primary">
                  {announcement.title || "Announcement"}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {scopeLabel} • {formatDate(announcement.date_created)}
                </Typography>
              </Box>
              <IconButton onClick={closeDetails} aria-label="Close announcement">
                <CloseIcon />
              </IconButton>
            </DialogTitle>
            <DialogContent dividers>
              <Box
                sx={{
                  m: 0,
                  overflowWrap: "anywhere",
                  lineHeight: 1.7,
                  color: "text.primary",
                  "& p": { m: 0, mb: 1 },
                  "& p:last-child": { mb: 0 },
                  "& ul, & ol": { pl: 3, my: 0.75 },
                }}
                dangerouslySetInnerHTML={{ __html: formattedBodyHtml }}
              />

              {announcementLink && (
                <MuiLink
                  href={announcementLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.75,
                    mt: 2,
                    overflowWrap: "anywhere",
                  }}
                >
                  {announcement.link}
                  <LaunchIcon fontSize="small" />
                </MuiLink>
              )}

              {imageNames.length > 0 && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "repeat(2, minmax(0, 1fr))",
                    },
                    gap: 2,
                    mt: 3,
                  }}
                >
                  {imageNames.map((image, index) => {
                    const imageUrl = `${imageBaseUrl}/${encodeURIComponent(image)}`;
                    const imageName = `Announcement image ${index + 1}`;
                    return (
                      <ButtonBase
                        key={image}
                        aria-label={`View ${imageName}`}
                        onClick={() =>
                          setPreviewImage({ url: imageUrl, name: imageName })
                        }
                        sx={{
                          width: "100%",
                          minHeight: 44,
                          aspectRatio: "4 / 3",
                          overflow: "hidden",
                          borderRadius: 2,
                          bgcolor: "action.hover",
                        }}
                      >
                        <Box
                          component="img"
                          src={imageUrl}
                          alt={imageName}
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                          sx={{
                            display: "block",
                            width: "100%",
                            height: "100%",
                            objectFit: "contain",
                          }}
                        />
                      </ButtonBase>
                    );
                  })}
                </Box>
              )}
            </DialogContent>
          </>
        )}
      </Dialog>
    </Card>
  );
}

export default AnnouncementCard;
