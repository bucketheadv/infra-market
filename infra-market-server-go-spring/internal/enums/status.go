package enums

import "github.com/bucketheadv/infra-go/typex"

// Status 状态枚举
type Status string

const (
	StatusActive   Status = "active"
	StatusInactive Status = "inactive"
	StatusDeleted  Status = "deleted"
)

func (s Status) Code() string {
	return string(s)
}

func StatusFromCode(code string) *Status {
	statuses := map[string]Status{
		"active":   StatusActive,
		"inactive": StatusInactive,
		"deleted":  StatusDeleted,
	}
	if status, ok := statuses[code]; ok {
		return typex.Ptr(status)
	}
	return nil
}
