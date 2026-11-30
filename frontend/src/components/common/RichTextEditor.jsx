import { useEffect, useRef, useState } from "react";
import {
  Box,
  Divider,
  FormControl,
  IconButton,
  Menu,
  MenuItem,
  Select,
  Tooltip,
  Typography,
} from "@mui/material";
import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatUnderlinedIcon from "@mui/icons-material/FormatUnderlined";
import FormatStrikethroughIcon from "@mui/icons-material/FormatStrikethrough";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatListNumberedIcon from "@mui/icons-material/FormatListNumbered";
import FormatAlignLeftIcon from "@mui/icons-material/FormatAlignLeft";
import FormatAlignCenterIcon from "@mui/icons-material/FormatAlignCenter";
import FormatAlignRightIcon from "@mui/icons-material/FormatAlignRight";
import FormatColorTextIcon from "@mui/icons-material/FormatColorText";
import FormatClearIcon from "@mui/icons-material/FormatClear";
import {
  hasHtmlMarkup,
  sanitizeAnnouncementHtml,
  stripAnnouncementHtml,
  toEditorHtml,
  toEditorValue,
} from "../../utils/announcementFormat";

const TEXT_COLORS = [
  { label: "Default", value: "inherit" },
  { label: "Charcoal", value: "#1f2937" },
  { label: "Blue", value: "#2563eb" },
  { label: "Teal", value: "#0f766e" },
  { label: "Green", value: "#15803d" },
  { label: "Amber", value: "#b45309" },
  { label: "Red", value: "#dc2626" },
  { label: "Purple", value: "#7c3aed" },
];

const TEXT_SIZES = [
  { label: "Small", value: "2" },
  { label: "Normal", value: "3" },
  { label: "Subheading", value: "4" },
  { label: "Heading", value: "5" },
];

const INLINE_FORMAT_TAGS = new Set([
  "B",
  "STRONG",
  "I",
  "EM",
  "U",
  "S",
  "STRIKE",
  "DEL",
  "SPAN",
  "FONT",
]);

const HEADING_FORMAT_TAGS = new Set(["H1", "H2", "H3"]);

const cleanPastedHtml = (rawHtml) => {
  const fragmentMatch = String(rawHtml || "").match(
    /<!--StartFragment-->([\s\S]*?)<!--EndFragment-->/i,
  );
  const targetHtml = fragmentMatch ? fragmentMatch[1] : String(rawHtml || "");
  return sanitizeAnnouncementHtml(targetHtml)
    .replace(/(<\/?(?:p|div|ul|ol|li|h[1-6]|blockquote)\b[^>]*>)\s*\r?\n\s*/gi, "$1")
    .replace(/\s*\r?\n\s*(<\/?(?:p|div|ul|ol|li|h[1-6]|blockquote)\b[^>]*>)/gi, "$1")
    .replace(
      /^(?:\s|&nbsp;|<br\s*\/?>|<(?:p|div|span)\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/(?:p|div|span)>)+/i,
      "",
    )
    .replace(
      /(?:\s|&nbsp;|<br\s*\/?>|<(?:p|div|span)\b[^>]*>(?:\s|&nbsp;|<br\s*\/?>)*<\/(?:p|div|span)>)+$/i,
      "",
    )
    .trim();
};

const stripFormattingFromNode = (node) => {
  if (!node) return null;
  if (node.nodeType === Node.TEXT_NODE) {
    return node.cloneNode(true);
  }
  if (node.nodeType === Node.DOCUMENT_FRAGMENT_NODE) {
    const fragment = document.createDocumentFragment();
    Array.from(node.childNodes).forEach((child) => {
      const cleaned = stripFormattingFromNode(child);
      if (cleaned) fragment.appendChild(cleaned);
    });
    return fragment;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tagName = node.tagName.toUpperCase();
  if (INLINE_FORMAT_TAGS.has(tagName)) {
    const fragment = document.createDocumentFragment();
    Array.from(node.childNodes).forEach((child) => {
      const cleaned = stripFormattingFromNode(child);
      if (cleaned) fragment.appendChild(cleaned);
    });
    return fragment;
  }

  const nextTag = HEADING_FORMAT_TAGS.has(tagName) ? "p" : tagName.toLowerCase();
  const nextElement = document.createElement(nextTag);
  Array.from(node.childNodes).forEach((child) => {
    const cleaned = stripFormattingFromNode(child);
    if (cleaned) nextElement.appendChild(cleaned);
  });
  return nextElement;
};

export default function RichTextEditor({
  label = "Announcement",
  value = "",
  onChange,
  placeholder = "Write your announcement...",
  disabled = false,
  required = false,
  minHeight = 160,
}) {
  const editorRef = useRef(null);
  const lastEmittedValueRef = useRef(null);
  const savedSelectionRef = useRef(null);
  const focusedRef = useRef(false);
  const [focused, setFocused] = useState(false);
  const [textSize, setTextSize] = useState("3");
  const [colorAnchor, setColorAnchor] = useState(null);
  const [activeFormats, setActiveFormats] = useState({
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    insertUnorderedList: false,
    insertOrderedList: false,
  });

  useEffect(() => {
    const editor = editorRef.current;
    if (!editor) return;
    if (focusedRef.current || value === lastEmittedValueRef.current) return;
    const incomingHtml = toEditorHtml(value);
    if (incomingHtml !== editor.innerHTML) {
      editor.innerHTML = incomingHtml;
    }
    lastEmittedValueRef.current = value;
  }, [value]);

  const refreshActiveFormats = () => {
    try {
      setActiveFormats({
        bold: document.queryCommandState("bold"),
        italic: document.queryCommandState("italic"),
        underline: document.queryCommandState("underline"),
        strikeThrough: document.queryCommandState("strikeThrough"),
        insertUnorderedList: document.queryCommandState("insertUnorderedList"),
        insertOrderedList: document.queryCommandState("insertOrderedList"),
      });
    } catch {
      // Ignore queryCommandState errors when selection is outside the document.
    }
  };

  const emitChange = () => {
    const editor = editorRef.current;
    if (!editor) return;
    const rawHtml = editor.innerHTML;
    const nextValue = stripAnnouncementHtml(rawHtml)
      ? hasHtmlMarkup(rawHtml)
        ? sanitizeAnnouncementHtml(rawHtml)
        : toEditorValue(rawHtml)
      : "";
    lastEmittedValueRef.current = nextValue;
    onChange?.(nextValue);
    refreshActiveFormats();
  };

  const runCommand = (command, commandValue = null) => {
    if (disabled) return;
    editorRef.current?.focus();
    document.execCommand("styleWithCSS", false, false);
    document.execCommand(command, false, commandValue);
    emitChange();
  };

  const handleSizeChange = (event) => {
    const nextSize = event.target.value;
    setTextSize(nextSize);
    editorRef.current?.focus();
    restoreSelection();
    runCommand("fontSize", nextSize);
  };

  const handleClearFormatting = () => {
    if (disabled || !editorRef.current) return;
    const editor = editorRef.current;
    editor.focus();
    restoreSelection();
    document.execCommand("styleWithCSS", false, false);

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editor.contains(range.commonAncestorContainer)) {
        if (!range.collapsed) {
          document.execCommand("removeFormat", false, null);
          document.execCommand("unlink", false, null);

          const updatedRange =
            selection.rangeCount > 0 ? selection.getRangeAt(0) : range;
          if (!updatedRange.collapsed && editor.contains(updatedRange.commonAncestorContainer)) {
            const cleanedFragment = stripFormattingFromNode(updatedRange.extractContents());
            const marker = document.createTextNode("");
            cleanedFragment.appendChild(marker);
            updatedRange.insertNode(cleanedFragment);

            const nextRange = document.createRange();
            nextRange.setStartAfter(marker);
            nextRange.collapse(true);
            selection.removeAllRanges();
            selection.addRange(nextRange);
            marker.remove();
          }
        } else {
          for (const cmd of ["bold", "italic", "underline", "strikeThrough"]) {
            try {
              if (document.queryCommandState(cmd)) {
                document.execCommand(cmd, false, null);
              }
            } catch {
              // Ignore unsupported queryCommandState checks.
            }
          }

          let blockNode =
            range.startContainer.nodeType === Node.ELEMENT_NODE
              ? range.startContainer
              : range.startContainer.parentElement;
          while (
            blockNode &&
            blockNode !== editor &&
            !/^(P|DIV|LI|H1|H2|H3|BLOCKQUOTE)$/i.test(blockNode.tagName)
          ) {
            blockNode = blockNode.parentElement;
          }

          if (blockNode && blockNode !== editor) {
            const cleanedBlock = stripFormattingFromNode(blockNode);
            if (cleanedBlock) {
              blockNode.replaceWith(cleanedBlock);
              const nextRange = document.createRange();
              nextRange.selectNodeContents(cleanedBlock);
              nextRange.collapse(false);
              selection.removeAllRanges();
              selection.addRange(nextRange);
            }
          } else {
            const cleanedAll = stripFormattingFromNode(
              (() => {
                const fullRange = document.createRange();
                fullRange.selectNodeContents(editor);
                return fullRange.extractContents();
              })(),
            );
            if (cleanedAll) {
              editor.appendChild(cleanedAll);
              const nextRange = document.createRange();
              nextRange.selectNodeContents(editor);
              nextRange.collapse(false);
              selection.removeAllRanges();
              selection.addRange(nextRange);
            }
          }
        }
      }
    }

    document.execCommand("justifyLeft", false, null);
    setTextSize("3");
    saveSelection();
    emitChange();
  };

  const saveSelection = () => {
    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      if (editorRef.current?.contains(range.commonAncestorContainer)) {
        savedSelectionRef.current = range.cloneRange();
      }
    }
  };

  const restoreSelection = () => {
    const range = savedSelectionRef.current;
    if (!range) return;
    const selection = window.getSelection();
    if (!selection) return;
    selection.removeAllRanges();
    selection.addRange(range);
  };

  const handleColorSelect = (colorValue) => {
    setColorAnchor(null);
    editorRef.current?.focus();
    restoreSelection();
    if (colorValue === "inherit") {
      runCommand("removeFormat");
      return;
    }
    runCommand("foreColor", colorValue);
  };

  const handlePaste = (event) => {
    if (disabled) return;
    event.preventDefault();
    const htmlData = event.clipboardData?.getData("text/html") || "";
    const textData = event.clipboardData?.getData("text/plain") || "";
    const cleanedHtml = htmlData ? cleanPastedHtml(htmlData) : "";
    const isEditorEmpty = !stripAnnouncementHtml(editorRef.current?.innerHTML || "");

    if (isEditorEmpty && editorRef.current) {
      editorRef.current.innerHTML = "";
    }

    if (cleanedHtml) {
      document.execCommand("insertHTML", false, cleanedHtml);
    } else {
      const cleanedText = isEditorEmpty
        ? textData.replace(/^[\s\u00A0]+/, "")
        : textData.replace(/^(?:[ \t\u00A0]*\r?\n)+/, "");
      document.execCommand("insertText", false, cleanedText);
    }
    emitChange();
  };

  const isEmpty = !stripAnnouncementHtml(value);

  const toggleButton = (title, command, IconComponent, activeKey) => {
    const isActive = Boolean(activeKey && activeFormats[activeKey]);
    return (
      <Tooltip title={title}>
        <span>
          <IconButton
            size="small"
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => runCommand(command)}
            color={isActive ? "primary" : "default"}
            sx={{
              borderRadius: 1,
              bgcolor: isActive ? "action.selected" : "transparent",
            }}
            aria-label={title}
          >
            <IconComponent fontSize="small" />
          </IconButton>
        </span>
      </Tooltip>
    );
  };

  return (
    <Box>
      <Typography
        variant="subtitle2"
        sx={{ mb: 0.75, fontWeight: 600, color: "text.primary" }}
      >
        {label}
        {required ? " *" : ""}
      </Typography>
      <Box
        sx={{
          border: "1px solid",
          borderColor: focused ? "primary.main" : "divider",
          borderRadius: 1.5,
          overflow: "hidden",
          bgcolor: "background.paper",
          boxShadow: focused ? "0 0 0 1px rgba(37, 99, 235, 0.25)" : "none",
          transition: "border-color 0.15s ease, box-shadow 0.15s ease",
          opacity: disabled ? 0.7 : 1,
        }}
      >
        {/* Formatting Toolbar */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 0.5,
            px: 1,
            py: 0.75,
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: "action.hover",
          }}
        >
          <FormControl size="small" sx={{ minWidth: 112 }}>
            <Select
              value={textSize}
              onMouseDown={saveSelection}
              onChange={handleSizeChange}
              disabled={disabled}
              aria-label="Text size"
              sx={{
                fontSize: "0.8rem",
                height: 30,
                bgcolor: "background.paper",
              }}
            >
              {TEXT_SIZES.map((option) => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

          {toggleButton("Bold", "bold", FormatBoldIcon, "bold")}
          {toggleButton("Italic", "italic", FormatItalicIcon, "italic")}
          {toggleButton("Underline", "underline", FormatUnderlinedIcon, "underline")}
          {toggleButton(
            "Strikethrough",
            "strikeThrough",
            FormatStrikethroughIcon,
            "strikeThrough",
          )}

          <Tooltip title="Text Color">
            <span>
              <IconButton
                size="small"
                disabled={disabled}
                onMouseDown={(event) => {
                  event.preventDefault();
                  saveSelection();
                }}
                onClick={(event) => setColorAnchor(event.currentTarget)}
                aria-label="Text Color"
                sx={{ borderRadius: 1 }}
              >
                <FormatColorTextIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
          <Menu
            anchorEl={colorAnchor}
            open={Boolean(colorAnchor)}
            onClose={() => setColorAnchor(null)}
          >
            {TEXT_COLORS.map((item) => (
              <MenuItem
                key={item.label}
                onClick={() => handleColorSelect(item.value)}
                sx={{ gap: 1.5 }}
              >
                <Box
                  sx={{
                    width: 14,
                    height: 14,
                    borderRadius: "50%",
                    bgcolor: item.value === "inherit" ? "text.primary" : item.value,
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                />
                <Typography variant="body2">{item.label}</Typography>
              </MenuItem>
            ))}
          </Menu>

          <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

          {toggleButton(
            "Bulleted List",
            "insertUnorderedList",
            FormatListBulletedIcon,
            "insertUnorderedList",
          )}
          {toggleButton(
            "Numbered List",
            "insertOrderedList",
            FormatListNumberedIcon,
            "insertOrderedList",
          )}

          <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

          {toggleButton("Align Left", "justifyLeft", FormatAlignLeftIcon)}
          {toggleButton("Align Center", "justifyCenter", FormatAlignCenterIcon)}
          {toggleButton("Align Right", "justifyRight", FormatAlignRightIcon)}

          <Divider orientation="vertical" flexItem sx={{ mx: 0.25 }} />

          <Tooltip title="Clear Formatting">
            <span>
              <IconButton
                size="small"
                disabled={disabled}
                onMouseDown={(event) => event.preventDefault()}
                onClick={handleClearFormatting}
                sx={{ borderRadius: 1 }}
                aria-label="Clear Formatting"
              >
                <FormatClearIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Box>

        {/* Editable Area */}
        <Box sx={{ position: "relative" }}>
          {isEmpty && (
            <Typography
              variant="body2"
              color="text.disabled"
              sx={{
                position: "absolute",
                top: 12,
                left: 14,
                pointerEvents: "none",
                userSelect: "none",
              }}
            >
              {placeholder}
            </Typography>
          )}
          <Box
            ref={editorRef}
            contentEditable={!disabled}
            suppressContentEditableWarning
            onInput={emitChange}
            onKeyUp={() => {
              saveSelection();
              refreshActiveFormats();
            }}
            onMouseUp={() => {
              saveSelection();
              refreshActiveFormats();
            }}
            onPaste={handlePaste}
            onFocus={() => {
              focusedRef.current = true;
              setFocused(true);
              refreshActiveFormats();
            }}
            onBlur={() => {
              focusedRef.current = false;
              setFocused(false);
              emitChange();
            }}
            role="textbox"
            aria-multiline="true"
            aria-label={label}
            sx={{
              minHeight,
              maxHeight: 360,
              overflowY: "auto",
              px: 1.75,
              py: 1.5,
              outline: "none",
              color: "text.primary",
              fontSize: "0.95rem",
              lineHeight: 1.65,
              wordBreak: "break-word",
              whiteSpace: "pre-wrap",
              "& ul, & ol": { pl: 3, my: 0.75 },
              "& p": { my: 0.5 },
              "& p:first-of-type": { mt: 0 },
              "& p:last-of-type": { mb: 0 },
            }}
          />
        </Box>
      </Box>
    </Box>
  );
}
