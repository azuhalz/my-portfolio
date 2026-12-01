package model

import "time"

type DashboardDailyMetric struct {
	Date  string `json:"date"`
	Count int64  `json:"count"`
}

type DashboardTrend struct {
	CurrentPeriod  int64                  `json:"current_period"`
	PreviousPeriod int64                  `json:"previous_period"`
	ChangePercent  *float64               `json:"change_percent"`
	Daily          []DashboardDailyMetric `json:"daily"`
}

type DashboardStats struct {
	TotalProjects  int64      `json:"total_projects"`
	TotalViews     int64      `json:"total_views"`
	TotalMessages  int64      `json:"total_messages"`
	LastUpdated    *time.Time `json:"last_updated"`
	RecentMessages []Message  `json:"recent_messages"`

	ProjectsTrend DashboardTrend `json:"projects_trend"`
	ViewsTrend    DashboardTrend `json:"views_trend"`
	MessagesTrend DashboardTrend `json:"messages_trend"`
}
