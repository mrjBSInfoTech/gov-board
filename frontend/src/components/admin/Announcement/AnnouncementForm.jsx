import React, { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Slide,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteIcon from "@mui/icons-material/Delete";
import { API_BASE_URL } from "../../../api/apiBaseURL";
import { getAnnouncementImages } from "../../../utils/announcementImages";
import { stripAnnouncementHtml } from "../../../utils/announcementFormat";
import RichTextEditor from "../../common/RichTextEditor";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const GOVERNANCE_IMAGE_BASE_URL = `${API_BASE_URL}/uploads/admin/governanceAnnouncement`;

/**
 * Modal dialog for creating or editing a governance announcement.
 */
export default function AnnouncementForm({
  open,
  onClose,
  selectedAnnouncement = null,
  onSubmit,
  loading = false,
}) {
  const isEdit = Boolean(selectedAnnouncement?.announcement_id);

  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [link, setLink] = useState("");
  const [files, setFiles] = useState([]);
  const [filePreviews, setFilePreviews] = useState([]);
  const [sendUpdateEmail, setSendUpdateEmail] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    if (selectedAnnouncement) {
      setTitle(selectedAnnouncement.title || "");
      setBody(selectedAnnouncement.announcement_body || "");
      setLink(selectedAnnouncement.link || "");
    } else {
      setTitle("");
      setBody("");
      setLink("");
    }
    setFiles([]);
    setSendUpdateEmail(false);
    setError("");
  }, [open, selectedAnnouncement]);

  useEffect(() => {
    const previews = files.map((file) => ({
      file,
      url: URL.createObjectURL(file),
    }));
    setFilePreviews(previews);
    return () => previews.forEach(({ url }) => URL.revokeObjectURL(url));
  }, [files]);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files || []);
    if (selectedFiles.length) {
      setFiles((currentFiles) => [...currentFiles, ...selectedFiles]);
    }
    event.target.value = "";
  };

  const hasBodyText = Boolean(stripAnnouncementHtml(body));
  const savedImages = getAnnouncementImages(selectedAnnouncement);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    if (!hasBodyText) {
      setError("Announcement text is required.");
      return;
    }

    setError("");
    try {
      await onSubmit({
        title: title.trim(),
        announcement_body: body.trim(),
        link: link.trim(),
        files,
        ...(isEdit ? { send_update_email: sendUpdateEmail } : {}),
      });
    } catch (submitError) {
      setError(
        submitError.message ||
          (isEdit
            ? "Unable to update announcement."
            : "Unable to post announcement."),
      );
    }
  };

  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onClose}
      TransitionComponent={Transition}
      keepMounted
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: 3 } }}
    >
      <DialogTitle
        sx={{
          fontWeight: "bold",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        {isEdit ? "Edit Announcement" : "New Announcement"}
        <IconButton
          onClick={onClose}
          size="small"
          disabled={loading}
          aria-label="Close announcement dialog"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="Title / Subject (optional)"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. University-Wide Assembly"
              inputProps={{ maxLength: 200 }}
              disabled={loading}
              fullWidth
            />

            <RichTextEditor
              label="Announcement"
              value={body}
              onChange={setBody}
              placeholder="Write your announcement..."
              disabled={loading}
              required
            />

            <TextField
              label="Link (optional)"
              value={link}
              onChange={(event) => setLink(event.target.value)}
              placeholder="https://example.com"
              inputProps={{ maxLength: 255 }}
              disabled={loading}
              fullWidth
            />

            <Box>
              <Button
                component="label"
                variant="outlined"
                startIcon={<CloudUploadIcon />}
                disabled={loading}
              >
                {isEdit ? "Add more photos" : "Add photos"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  multiple
                  hidden
                  onChange={handleFileChange}
                />
              </Button>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: "block", mt: 0.5 }}
              >
                JPG, PNG, GIF, WEBP; no photo-count limit; up to 10 MB per photo.
              </Typography>

              {(savedImages.length > 0 || filePreviews.length > 0) && (
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
                    gap: 1,
                    mt: 1.5,
                  }}
                >
                  {savedImages.map((image) => (
                    <Box key={`saved-${image}`}>
                      <Box
                        component="img"
                        src={`${GOVERNANCE_IMAGE_BASE_URL}/${encodeURIComponent(image)}`}
                        alt="Saved announcement attachment"
                        sx={{
                          width: "100%",
                          height: 100,
                          objectFit: "cover",
                          borderRadius: 1,
                        }}
                      />
                    </Box>
                  ))}
                  {filePreviews.map(({ file, url }, index) => (
                    <Box
                      key={`${file.name}-${index}`}
                      sx={{ position: "relative" }}
                    >
                      <Box
                        component="img"
                        src={url}
                        alt={file.name}
                        sx={{
                          width: "100%",
                          height: 100,
                          objectFit: "cover",
                          borderRadius: 1,
                        }}
                      />
                      <Tooltip title="Remove photo">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={() =>
                            setFiles((currentFiles) =>
                              currentFiles.filter(
                                (_, fileIndex) => fileIndex !== index,
                              ),
                            )
                          }
                          sx={{
                            position: "absolute",
                            top: 4,
                            right: 4,
                            bgcolor: "background.paper",
                          }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  ))}
                </Box>
              )}
            </Box>

            {isEdit && (
              <FormControlLabel
                control={
                  <Checkbox
                    checked={sendUpdateEmail}
                    onChange={(event) => setSendUpdateEmail(event.target.checked)}
                    disabled={loading}
                  />
                }
                label="Send update email to students"
              />
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={onClose} color="inherit" disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading || !hasBodyText}
            startIcon={
              loading ? <CircularProgress size={18} color="inherit" /> : null
            }
          >
            {loading
              ? isEdit
                ? "Saving..."
                : "Posting..."
              : isEdit
                ? "Save changes"
                : "Post announcement"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
