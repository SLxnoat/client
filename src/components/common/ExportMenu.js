import React from 'react';
import {
  Button,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import { FileDownload, PictureAsPdf, TableChart, Archive } from '@mui/icons-material';

/**
 * ExportMenu
 * Consistent export action menu (CSV, Excel, PDF, ZIP, etc.)
 */
const ExportMenu = ({
  onExportCSV,
  onExportExcel,
  onExportPDF,
  onExportZip,
  disabled,
  label = 'Export',
}) => {
  const [anchorEl, setAnchorEl] = React.useState(null);
  const open = Boolean(anchorEl);

  const handleOpen = (event) => setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleExport = (callback) => {
    if (callback) {
      callback();
    }
    handleClose();
  };

  return (
    <>
      <Button
        variant="outlined"
        startIcon={<FileDownload />}
        onClick={handleOpen}
        disabled={disabled}
      >
        {label}
      </Button>

      <Menu anchorEl={anchorEl} open={open} onClose={handleClose}>
        {onExportCSV && (
          <MenuItem onClick={() => handleExport(onExportCSV)}>
            <ListItemIcon>
              <TableChart fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="CSV" secondary="Spreadsheet friendly" />
          </MenuItem>
        )}

        {onExportExcel && (
          <MenuItem onClick={() => handleExport(onExportExcel)}>
            <ListItemIcon>
              <TableChart fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Excel" secondary="Multi-sheet workbook" />
          </MenuItem>
        )}

        {onExportPDF && (
          <MenuItem onClick={() => handleExport(onExportPDF)}>
            <ListItemIcon>
              <PictureAsPdf fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="PDF" secondary="Share-ready report" />
          </MenuItem>
        )}

        {(onExportCSV || onExportExcel || onExportPDF) && onExportZip && <Divider />}

        {onExportZip && (
          <MenuItem onClick={() => handleExport(onExportZip)}>
            <ListItemIcon>
              <Archive fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Archive" secondary="Full backup (ZIP)" />
          </MenuItem>
        )}
      </Menu>
    </>
  );
};

export default ExportMenu;

