import React, { useMemo, useState } from 'react';
import { Box, Fade, useMediaQuery } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';

const Layout = ({ children }) => {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('md'));
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const sidebarWidth = sidebarOpen ? 296 : 92;

  const mainPadding = useMemo(
    () => ({
      xs: 2,
      sm: 3,
      md: 3,
      xl: 3,
    }),
    []
  );

  const handleSidebarToggle = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleMobileDrawerToggle = () => {
    setMobileDrawerOpen((prev) => !prev);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: 'background.default',
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'radial-gradient(circle at 10% 20%, rgba(31, 122, 77, 0.08), transparent 45%), radial-gradient(circle at 80% 0%, rgba(14, 165, 233, 0.08), transparent 35%)',
          pointerEvents: 'none',
          zIndex: 0,
        },
      }}
    >
      <Sidebar
        open={sidebarOpen}
        onToggle={handleSidebarToggle}
        mobileOpen={mobileDrawerOpen}
        onMobileToggle={handleMobileDrawerToggle}
      />

      <Box
        sx={{
          // ml: { xs: 0, md: `${sidebarWidth}px` }, // Removed to fix double spacing
          flexGrow: 1,
          transition: 'margin 0.3s ease',
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Header
          sidebarWidth={sidebarWidth}
          onToggleSidebar={handleSidebarToggle}
          sidebarOpen={sidebarOpen}
          onMobileDrawerToggle={handleMobileDrawerToggle}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            px: mainPadding,
            pt: { xs: 11, sm: 12 },
            pb: { xs: 2, md: 3 },
            minHeight: 'calc(100vh - 72px)',
            maxWidth: '100%',
          }}
        >
          <Fade in timeout={450}>
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                gap: { xs: 1.5, md: 2 },
              }}
            >
              {children}
            </Box>
          </Fade>
        </Box>

        <Footer compact={!isDesktop} />
      </Box>
    </Box>
  );
};

export default Layout;
