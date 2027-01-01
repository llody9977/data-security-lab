package main

import "testing"

func TestExamples(t *testing.T) {
	for _, c := range []struct {
		f    Facts
		want string
	}{
		{Facts{"employment", "covered", "bulk", "none", "noncovered", "na"}, "incomplete"},
		{Facts{"employment", "covered", "bulk", "none", "noncovered", "unknown"}, "incomplete"},
		{Facts{"employment", "covered", "bulk", "none", "noncovered", "controls"}, "restricted"},
		{Facts{"employment", "covered", "bulk", "none", "noncovered", "inherent"}, "noAccess"},
		{Facts{"employment", "covered", "bulk", "none", "unknown", "na"}, "incomplete"},
		{Facts{"employment", "covered", "bulk", "none", "admin", "na"}, "restricted"},
		{Facts{"employment", "covered", "other", "none", "none", "na"}, "noData"},
		{Facts{"vendor", "covered", "bulk", "none", "encrypted", "na"}, "restricted"},
		{Facts{"employment", "covered", "omic", "pending", "blocked", "na"}, "omic"},
		{Facts{"vendor", "country", "omic", "none", "noncovered", "controls"}, "omic"},
		{Facts{"investment", "country", "bulk", "none", "direct", "na"}, "restricted"},
		{Facts{"brokerage", "covered", "government", "pending", "noncovered", "controls"}, "brokerage"},
		{Facts{"brokerage", "foreign", "omic", "none", "direct", "na"}, "onward"},
		{Facts{"brokerage", "foreign", "government", "none", "blocked", "na"}, "onward"},
		{Facts{"vendor", "us", "bulk", "none", "direct", "na"}, "domestic"},
		{Facts{"vendor", "foreign", "bulk", "none", "direct", "na"}, "otherParty"},
		{Facts{"vendor", "covered", "unknown", "none", "none", "na"}, "noAccess"},
		{Facts{"investment", "covered", "other", "none", "direct", "na"}, "noData"},
		{Facts{"vendor", "covered", "bulk", "exempt", "direct", "na"}, "exempt"},
		{Facts{"brokerage", "country", "bulk", "license", "direct", "na"}, "license"},
		{Facts{"vendor", "covered", "bulk", "unknown", "direct", "na"}, "authority"},
		{Facts{"vendor", "covered", "unknown", "none", "direct", "na"}, "incomplete"},
		{Facts{"vendor", "unknown", "bulk", "none", "direct", "na"}, "incomplete"},
		{Facts{"garbage", "covered", "other", "exempt", "direct", "na"}, "incomplete"},
		{Facts{"employment", "none", "bulk", "none", "none", "na"}, "incomplete"},
		{Facts{"employment", "covered", "bulk", "none", "direct", "inherent"}, "incomplete"},
		{Facts{"employment", "covered", "bulk", "none", "noncovered", "bad"}, "incomplete"},
		{Facts{"employment", "covered", "bulk", "none", "", ""}, "incomplete"},
	} {
		if got := Screen(c.f); got != c.want {
			t.Errorf("%+v got %s want %s", c.f, got, c.want)
		}
	}
}

// For general bulk, government, bulk 'omic, other and unknown data respectively,
// these are the expected outcomes where the arrangement gives direct access.
func directOutcome(f Facts, dataIndex int) string {
	rows := map[string][5]string{
		"covered": {"restricted", "restricted", "omic", "noData", "incomplete"},
		"country": {"restricted", "restricted", "omic", "noData", "incomplete"},
		"foreign": {"otherParty", "otherParty", "otherParty", "noData", "incomplete"},
		"us":      {"domestic", "domestic", "domestic", "noData", "domestic"},
		"unknown": {"incomplete", "incomplete", "incomplete", "noData", "incomplete"},
	}
	want := rows[f.Party][dataIndex]
	if f.Agreement == "brokerage" {
		switch want {
		case "restricted":
			want = "brokerage"
		case "otherParty":
			want = "onward"
		}
	}
	switch want {
	case "brokerage", "onward", "restricted", "omic":
		switch f.Authority {
		case "exempt", "license":
			return f.Authority
		case "unknown":
			return "authority"
		}
	}
	return want
}

func TestMatrix(t *testing.T) {
	// Holding all other facts fixed, test the two definitive exclusions,
	// ambiguous access and every situation where safeguards leave scope intact.
	var valid, stale int
	for _, a := range domains[0] {
		for _, p := range domains[1] {
			for k, d := range domains[2] {
				for _, h := range domains[3] {
					f := Facts{a, p, d, h, "direct", "na"}
					base := directOutcome(f, k)
					absent, uncertain := "noAccess", "incomplete"
					switch base {
					case "noData":
						absent, uncertain = base, base
					case "domestic", "otherParty":
						uncertain = base
					}
					check := func(access, reason, want string) {
						t.Helper()
						f.Access, f.Reason = access, reason
						if got := Screen(f); got != want {
							t.Errorf("%+v got %s want %s", f, got, want)
						}
					}
					for _, access := range []string{"direct", "admin", "blocked", "encrypted"} {
						check(access, "na", base)
						valid++
					}
					check("noncovered", "controls", base)
					check("noncovered", "inherent", absent)
					check("none", "na", absent)
					check("unknown", "na", uncertain)
					check("noncovered", "unknown", uncertain)
					check("noncovered", "na", uncertain)
					valid += 6
					for _, access := range domains[4] {
						if access == "noncovered" {
							continue
						}
						for _, reason := range []string{"controls", "inherent", "unknown"} {
							check(access, reason, "incomplete")
							stale++
						}
					}
				}
			}
		}
	}
	if valid != 5000 || stale != 9000 {
		t.Fatalf("unexpected input counts %d valid and %d stale", valid, stale)
	}
	t.Logf("%d input combinations checked, plus %d stale follow-up answers", valid, stale)
}
