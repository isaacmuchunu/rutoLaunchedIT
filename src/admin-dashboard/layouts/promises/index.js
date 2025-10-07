/**
 * Promise Tracker Admin - Promises Management Layout
 * Manage and moderate political promises
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Icons
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close";
import VisibilityIcon from "@mui/icons-material/Visibility";

function Promises() {
  const [promises, setPromises] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchPromises();
  }, [filter]);

  const fetchPromises = async () => {
    try {
      setLoading(true);
      let endpoint = '/api/admin/promises';
      if (filter !== 'all') {
        endpoint += `?status=${filter}`;
      }
      const response = await axios.get(endpoint);
      setPromises(response.data.data || []);
    } catch (error) {
      console.error('Error fetching promises:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeratePromise = async (id, action) => {
    try {
      await axios.patch(`/api/admin/promises/${id}/moderate`, { action });
      fetchPromises();
    } catch (error) {
      console.error('Error moderating promise:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'verified': return 'success';
      case 'disputed': return 'error';
      case 'pending': return 'warning';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'error';
      case 'medium': return 'warning';
      case 'low': return 'info';
      default: return 'default';
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <MDBox mb={3} display="flex" justifyContent="space-between" alignItems="center">
              <MDTypography variant="h3" fontWeight="bold">
                Promises Management
              </MDTypography>
              <MDBox display="flex" gap={2}>
                <MDButton
                  variant={filter === 'all' ? 'contained' : 'outlined'}
                  onClick={() => setFilter('all')}
                >
                  All
                </MDButton>
                <MDButton
                  variant={filter === 'pending' ? 'contained' : 'outlined'}
                  onClick={() => setFilter('pending')}
                >
                  Pending
                </MDButton>
                <MDButton
                  variant={filter === 'verified' ? 'contained' : 'outlined'}
                  onClick={() => setFilter('verified')}
                >
                  Verified
                </MDButton>
                <MDButton
                  variant={filter === 'disputed' ? 'contained' : 'outlined'}
                  onClick={() => setFilter('disputed')}
                >
                  Disputed
                </MDButton>
              </MDBox>
            </MDBox>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium">
                  Promises ({promises.length})
                </MDTypography>
              </MDBox>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Title</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Priority</TableCell>
                      <TableCell>Author</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          Loading promises...
                        </TableCell>
                      </TableRow>
                    ) : promises.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} align="center">
                          No promises found
                        </TableCell>
                      </TableRow>
                    ) : (
                      promises.map((promise) => (
                        <TableRow key={promise._id}>
                          <TableCell>
                            <MDTypography variant="body2" fontWeight="medium">
                              {promise.title}
                            </MDTypography>
                          </TableCell>
                          <TableCell>
                            <Chip label={promise.category} size="small" />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={promise.verificationStatus || 'unverified'}
                              color={getStatusColor(promise.verificationStatus)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={promise.priority || 'medium'}
                              color={getPriorityColor(promise.priority)}
                              size="small"
                            />
                          </TableCell>
                          <TableCell>
                            {promise.createdBy?.username || 'Unknown'}
                          </TableCell>
                          <TableCell>
                            {new Date(promise.createdAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <MDBox display="flex" gap={1}>
                              <Tooltip title="View Details">
                                <IconButton size="small">
                                  <VisibilityIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Verify">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() => handleModeratePromise(promise._id, 'verified')}
                                >
                                  <CheckIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Dispute">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() => handleModeratePromise(promise._id, 'disputed')}
                                >
                                  <CloseIcon />
                                </IconButton>
                              </Tooltip>
                            </MDBox>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Promises;