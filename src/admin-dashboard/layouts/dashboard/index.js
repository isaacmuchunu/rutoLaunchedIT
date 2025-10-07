/**
 * Promise Tracker Admin Dashboard Layout
 * Main dashboard overview with stats and recent activity
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/dashboard');
      setDashboardData(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleModeratePromise = async (id, action) => {
    try {
      await axios.patch(`/api/admin/promises/${id}/moderate`, { action });
      fetchDashboardData();
    } catch (error) {
      console.error('Error moderating promise:', error);
    }
  };

  const handleModerateComment = async (id, action) => {
    try {
      await axios.patch(`/api/admin/comments/${id}/moderate`, { action });
      fetchDashboardData();
    } catch (error) {
      console.error('Error moderating comment:', error);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <MDBox pt={6} pb={3}>
          <Grid container spacing={6}>
            <Grid item xs={12}>
              <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="200px">
                <MDTypography variant="h6">Loading dashboard...</MDTypography>
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>
        <Footer />
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <MDBox mb={3}>
              <MDTypography variant="h3" fontWeight="bold">
                Promise Tracker Admin Dashboard
              </MDTypography>
              <MDTypography variant="body2" color="text">
                Monitor and manage political promise tracking
              </MDTypography>
            </MDBox>
          </Grid>

          {/* Statistics Cards */}
          {dashboardData && (
            <>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="info"
                    icon="people"
                    title="Total Users"
                    count={dashboardData.overview.totalUsers}
                    percentage={{
                      color: "success",
                      amount: "+3%",
                      label: "than last month",
                    }}
                  />
                </MDBox>
              </Grid>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="success"
                    icon="assignment"
                    title="Total Promises"
                    count={dashboardData.overview.totalPromises}
                    percentage={{
                      color: "success",
                      amount: "+1%",
                      label: "than yesterday",
                    }}
                  />
                </MDBox>
              </Grid>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="warning"
                    icon="schedule"
                    title="Pending Review"
                    count={dashboardData.overview.pendingPromises}
                    percentage={{
                      color: "warning",
                      amount: "+2%",
                      label: "than yesterday",
                    }}
                  />
                </MDBox>
              </Grid>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="error"
                    icon="flag"
                    title="Pending Comments"
                    count={dashboardData.overview.pendingComments}
                    percentage={{
                      color: "error",
                      amount: "+5%",
                      label: "than yesterday",
                    }}
                  />
                </MDBox>
              </Grid>
            </>
          )}

          {/* Recent Activity */}
          <Grid item xs={12} lg={6}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium">
                  Recent Promises
                </MDTypography>
              </MDBox>
              <MDBox p={3} pt={0}>
                {dashboardData?.recent?.promises?.map((promise) => (
                  <MDBox key={promise._id} display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <MDBox>
                      <MDTypography variant="body2" fontWeight="medium">
                        {promise.title}
                      </MDTypography>
                      <MDTypography variant="caption" color="text">
                        by {promise.createdBy?.username || 'Unknown'}
                      </MDTypography>
                    </MDBox>
                    <MDBox display="flex" gap={1}>
                      <MDButton
                        variant="outlined"
                        color="success"
                        size="small"
                        onClick={() => handleModeratePromise(promise._id, 'verified')}
                      >
                        Verify
                      </MDButton>
                      <MDButton
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={() => handleModeratePromise(promise._id, 'disputed')}
                      >
                        Dispute
                      </MDButton>
                    </MDBox>
                  </MDBox>
                ))}
              </MDBox>
            </Card>
          </Grid>

          <Grid item xs={12} lg={6}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium">
                  Recent Comments
                </MDTypography>
              </MDBox>
              <MDBox p={3} pt={0}>
                {dashboardData?.recent?.comments?.map((comment) => (
                  <MDBox key={comment._id} display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <MDBox>
                      <MDTypography variant="body2" fontWeight="medium">
                        {comment.content.substring(0, 50)}...
                      </MDTypography>
                      <MDTypography variant="caption" color="text">
                        by {comment.author?.username || 'Unknown'}
                      </MDTypography>
                    </MDBox>
                    <MDBox display="flex" gap={1}>
                      <MDButton
                        variant="outlined"
                        color="success"
                        size="small"
                        onClick={() => handleModerateComment(comment._id, 'approve')}
                      >
                        Approve
                      </MDButton>
                      <MDButton
                        variant="outlined"
                        color="error"
                        size="small"
                        onClick={() => handleModerateComment(comment._id, 'reject')}
                      >
                        Reject
                      </MDButton>
                    </MDBox>
                  </MDBox>
                ))}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
