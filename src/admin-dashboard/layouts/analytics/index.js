/**
 * Promise Tracker Admin - Analytics Layout
 * Reports and statistics for admin insights
 */

import React, { useState, useEffect } from "react";
import axios from "axios";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

function Analytics() {
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalyticsData();
  }, []);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/admin/analytics');
      setAnalyticsData(response.data.data);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
    } finally {
      setLoading(false);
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
                <MDTypography variant="h6">Loading analytics...</MDTypography>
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
                Analytics & Reports
              </MDTypography>
              <MDTypography variant="body2" color="text">
                Comprehensive insights into platform usage and content
              </MDTypography>
            </MDBox>
          </Grid>

          {/* Key Metrics */}
          {analyticsData && (
            <>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="info"
                    icon="people"
                    title="Total Users"
                    count={analyticsData.users.total}
                    percentage={{
                      color: "success",
                      amount: `+${analyticsData.users.growth}%`,
                      label: "this month",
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
                    count={analyticsData.promises.total}
                    percentage={{
                      color: "success",
                      amount: `+${analyticsData.promises.growth}%`,
                      label: "this month",
                    }}
                  />
                </MDBox>
              </Grid>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="warning"
                    icon="comment"
                    title="Total Comments"
                    count={analyticsData.comments.total}
                    percentage={{
                      color: "warning",
                      amount: `+${analyticsData.comments.growth}%`,
                      label: "this month",
                    }}
                  />
                </MDBox>
              </Grid>
              <Grid item xs={12} sm={6} xl={3}>
                <MDBox mb={1.5}>
                  <ComplexStatisticsCard
                    color="error"
                    icon="visibility"
                    title="Total Views"
                    count={analyticsData.views.total}
                    percentage={{
                      color: "error",
                      amount: `+${analyticsData.views.growth}%`,
                      label: "this month",
                    }}
                  />
                </MDBox>
              </Grid>
            </>
          )}

          {/* Category Distribution */}
          <Grid item xs={12} lg={6}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium">
                  Promises by Category
                </MDTypography>
              </MDBox>
              <MDBox p={3} pt={0}>
                {analyticsData?.categories?.map((category) => (
                  <MDBox key={category.name} display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <MDTypography variant="body2">{category.name}</MDTypography>
                    <MDBox display="flex" alignItems="center" gap={2}>
                      <MDBox
                        sx={{
                          width: `${(category.count / Math.max(...analyticsData.categories.map(c => c.count))) * 100}%`,
                          height: '8px',
                          backgroundColor: 'primary.main',
                          borderRadius: '4px',
                        }}
                      />
                      <MDTypography variant="body2" fontWeight="medium">
                        {category.count}
                      </MDTypography>
                    </MDBox>
                  </MDBox>
                ))}
              </MDBox>
            </Card>
          </Grid>

          {/* Status Distribution */}
          <Grid item xs={12} lg={6}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium">
                  Promise Status Distribution
                </MDTypography>
              </MDBox>
              <MDBox p={3} pt={0}>
                {analyticsData?.statuses?.map((status) => (
                  <MDBox key={status.name} display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <MDTypography variant="body2">{status.name}</MDTypography>
                    <MDBox display="flex" alignItems="center" gap={2}>
                      <MDBox
                        sx={{
                          width: `${(status.count / Math.max(...analyticsData.statuses.map(s => s.count))) * 100}%`,
                          height: '8px',
                          backgroundColor: 'secondary.main',
                          borderRadius: '4px',
                        }}
                      />
                      <MDTypography variant="body2" fontWeight="medium">
                        {status.count}
                      </MDTypography>
                    </MDBox>
                  </MDBox>
                ))}
              </MDBox>
            </Card>
          </Grid>

          {/* Quick Actions */}
          <Grid item xs={12}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h6" fontWeight="medium" mb={3}>
                  Quick Actions
                </MDTypography>
                <MDBox display="flex" gap={3} flexWrap="wrap">
                  <MDButton
                    variant="contained"
                    color="primary"
                    onClick={() => window.location.href = '/admin/reports/user-activity'}
                  >
                    User Activity Report
                  </MDButton>
                  <MDButton
                    variant="contained"
                    color="secondary"
                    onClick={() => window.location.href = '/admin/reports/content-stats'}
                  >
                    Content Statistics
                  </MDButton>
                  <MDButton
                    variant="contained"
                    color="success"
                    onClick={() => window.location.href = '/exports'}
                  >
                    Export Data
                  </MDButton>
                </MDBox>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default Analytics;