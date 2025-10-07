/**
 * Promise Tracker Admin - Content Moderation Layout
 * Moderate promises and comments
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";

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
import FlagIcon from "@mui/icons-material/Flag";

function Moderation() {
  const [activeTab, setActiveTab] = useState(0);
  const [pendingPromises, setPendingPromises] = useState([]);
  const [pendingComments, setPendingComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchModerationData();
  }, []);

  const fetchModerationData = async () => {
    try {
      setLoading(true);
      const [promisesRes, commentsRes] = await Promise.all([
        axios.get('/api/admin/promises?status=pending'),
        axios.get('/api/admin/comments?status=pending')
      ]);
      setPendingPromises(promisesRes.data.data || []);
      setPendingComments(commentsRes.data.data || []);
    } catch (error) {
      console.error('Error fetching moderation data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeratePromise = async (id, action) => {
    try {
      await axios.patch(`/api/admin/promises/${id}/moderate`, { action });
      fetchModerationData();
    } catch (error) {
      console.error('Error moderating promise:', error);
    }
  };

  const handleModerateComment = async (id, action) => {
    try {
      await axios.patch(`/api/admin/comments/${id}/moderate`, { action });
      fetchModerationData();
    } catch (error) {
      console.error('Error moderating comment:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <MDBox mb={3}>
              <MDTypography variant="h3" fontWeight="bold">
                Content Moderation
              </MDTypography>
              <MDTypography variant="body2" color="text">
                Review and moderate user-generated content
              </MDTypography>
            </MDBox>
          </Grid>

          <Grid item xs={12}>
            <Card>
              <MDBox p={3}>
                <Tabs value={activeTab} onChange={handleTabChange}>
                  <Tab
                    label={`Pending Promises (${pendingPromises.length})`}
                    icon={<FlagIcon />}
                    iconPosition="start"
                  />
                  <Tab
                    label={`Pending Comments (${pendingComments.length})`}
                    icon={<FlagIcon />}
                    iconPosition="start"
                  />
                </Tabs>
              </MDBox>

              {/* Pending Promises Tab */}
              {activeTab === 0 && (
                <MDBox p={3}>
                  <MDTypography variant="h6" fontWeight="medium" mb={2}>
                    Pending Promises
                  </MDTypography>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Title</TableCell>
                          <TableCell>Category</TableCell>
                          <TableCell>Author</TableCell>
                          <TableCell>Created</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              Loading...
                            </TableCell>
                          </TableRow>
                        ) : pendingPromises.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              No pending promises
                            </TableCell>
                          </TableRow>
                        ) : (
                          pendingPromises.map((promise) => (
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
                                  <Tooltip title="Approve">
                                    <IconButton
                                      size="small"
                                      color="success"
                                      onClick={() => handleModeratePromise(promise._id, 'verified')}
                                    >
                                      <CheckIcon />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Reject">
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
                </MDBox>
              )}

              {/* Pending Comments Tab */}
              {activeTab === 1 && (
                <MDBox p={3}>
                  <MDTypography variant="h6" fontWeight="medium" mb={2}>
                    Pending Comments
                  </MDTypography>
                  <TableContainer>
                    <Table>
                      <TableHead>
                        <TableRow>
                          <TableCell>Content</TableCell>
                          <TableCell>Author</TableCell>
                          <TableCell>Promise</TableCell>
                          <TableCell>Created</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {loading ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              Loading...
                            </TableCell>
                          </TableRow>
                        ) : pendingComments.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} align="center">
                              No pending comments
                            </TableCell>
                          </TableRow>
                        ) : (
                          pendingComments.map((comment) => (
                            <TableRow key={comment._id}>
                              <TableCell>
                                <MDTypography variant="body2">
                                  {comment.content.length > 50
                                    ? `${comment.content.substring(0, 50)}...`
                                    : comment.content}
                                </MDTypography>
                              </TableCell>
                              <TableCell>
                                {comment.author?.username || 'Unknown'}
                              </TableCell>
                              <TableCell>
                                {comment.promise?.title || 'Unknown Promise'}
                              </TableCell>
                              <TableCell>
                                {new Date(comment.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <MDBox display="flex" gap={1}>
                                  <Tooltip title="Approve">
                                    <IconButton
                                      size="small"
                                      color="success"
                                      onClick={() => handleModerateComment(comment._id, 'approve')}
                                    >
                                      <CheckIcon />
                                    </IconButton>
                                  </Tooltip>
                                  <Tooltip title="Reject">
                                    <IconButton
                                      size="small"
                                      color="error"
                                      onClick={() => handleModerateComment(comment._id, 'reject')}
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
                </MDBox>
              )}
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Moderation;