/**
 * Promise Tracker Admin - Settings Layout
 * Admin configuration and system settings
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";
import FormControlLabel from "@mui/material/FormControlLabel";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

function Settings() {
  const [settings, setSettings] = useState({
    siteName: 'Promise Tracker',
    allowRegistration: true,
    requireEmailVerification: true,
    enable2FA: true,
    maxFileSize: 10,
    sessionTimeout: 7,
    maintenanceMode: false,
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await axios.get('/api/admin/settings');
      setSettings(response.data.data);
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      await axios.put('/api/admin/settings', settings);
      setMessage('Settings saved successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      setMessage('Error saving settings');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <MDBox mb={3}>
              <MDTypography variant="h3" fontWeight="bold">
                Admin Settings
              </MDTypography>
              <MDTypography variant="body2" color="text">
                Configure system settings and preferences
              </MDTypography>
            </MDBox>
          </Grid>

          {message && (
            <Grid item xs={12}>
              <Alert severity={message.includes('Error') ? 'error' : 'success'}>
                {message}
              </Alert>
            </Grid>
          )}

          <Grid item xs={12} lg={6}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium" mb={3}>
                  General Settings
                </MDTypography>

                <MDBox mb={3}>
                  <TextField
                    fullWidth
                    label="Site Name"
                    value={settings.siteName}
                    onChange={(e) => handleChange('siteName', e.target.value)}
                    variant="outlined"
                  />
                </MDBox>

                <MDBox mb={3}>
                  <TextField
                    fullWidth
                    label="Max File Size (MB)"
                    type="number"
                    value={settings.maxFileSize}
                    onChange={(e) => handleChange('maxFileSize', parseInt(e.target.value))}
                    variant="outlined"
                  />
                </MDBox>

                <MDBox mb={3}>
                  <TextField
                    fullWidth
                    label="Session Timeout (days)"
                    type="number"
                    value={settings.sessionTimeout}
                    onChange={(e) => handleChange('sessionTimeout', parseInt(e.target.value))}
                    variant="outlined"
                  />
                </MDBox>
              </MDBox>
            </Card>
          </Grid>

          <Grid item xs={12} lg={6}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium" mb={3}>
                  Security Settings
                </MDTypography>

                <MDBox mb={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.allowRegistration}
                        onChange={(e) => handleChange('allowRegistration', e.target.checked)}
                      />
                    }
                    label="Allow User Registration"
                  />
                </MDBox>

                <MDBox mb={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.requireEmailVerification}
                        onChange={(e) => handleChange('requireEmailVerification', e.target.checked)}
                      />
                    }
                    label="Require Email Verification"
                  />
                </MDBox>

                <MDBox mb={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.enable2FA}
                        onChange={(e) => handleChange('enable2FA', e.target.checked)}
                      />
                    }
                    label="Enable Two-Factor Authentication"
                  />
                </MDBox>

                <MDBox mb={3}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={settings.maintenanceMode}
                        onChange={(e) => handleChange('maintenanceMode', e.target.checked)}
                      />
                    }
                    label="Maintenance Mode"
                  />
                </MDBox>
              </MDBox>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <MDBox display="flex" justifyContent="flex-end">
              <MDButton
                variant="contained"
                color="primary"
                onClick={handleSave}
                disabled={loading}
              >
                {loading ? 'Saving...' : 'Save Settings'}
              </MDButton>
            </MDBox>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Settings;