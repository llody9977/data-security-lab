// Package main screens a single leg of a transaction for educational use.
// Inputs describe facts before giving credit to CISA mitigations. This model
// assumes a U.S. person acting knowingly. It never authorizes a transaction.
package main

import "slices"

// Access describes the role. Reason explains why only non-covered data
// is available when Access is "noncovered". In every other case it is "na".
type Facts struct{ Agreement, Party, Data, Authority, Access, Reason string }

// Keep the argument order identical in the WebAssembly and offline evaluators.
var domains = [...][]string{
	{"vendor", "employment", "investment", "brokerage"},
	{"covered", "country", "foreign", "us", "unknown"},
	{"bulk", "government", "omic", "other", "unknown"},
	{"none", "exempt", "license", "pending", "unknown"},
	{"direct", "blocked", "encrypted", "admin", "noncovered", "none", "unknown"},
	{"na", "controls", "inherent", "unknown"},
}

func (f Facts) validReason() bool {
	return f.Access == "noncovered" || f.Reason == "na"
}

func Screen(f Facts) string {
	for i, x := range []string{f.Agreement, f.Party, f.Data, f.Authority, f.Access, f.Reason} {
		if !slices.Contains(domains[i], x) {
			return "incomplete"
		}
	}
	if !f.validReason() {
		return "incomplete"
	}
	// A definite exclusion on this direct leg is conclusive regardless of other
	// uncertain fields. Excluded paths do not make related activities exempt.
	if f.Data == "other" {
		return "noData"
	}
	if f.Access == "none" || f.Reason == "inherent" {
		return "noAccess"
	}
	if f.Party == "us" {
		return "domestic"
	}
	if f.Data == "unknown" || f.Party == "unknown" {
		return "incomplete"
	}
	if f.Party == "foreign" && f.Agreement != "brokerage" {
		return "otherParty"
	}
	// 28 CFR 202.201 and DOJ FAQ 68. Blocking otherwise available access
	// with safeguards does not remove coverage. A login alone is inconclusive.
	if f.Access == "unknown" || (f.Access == "noncovered" && f.Reason != "controls") {
		return "incomplete"
	}
	if f.Authority == "unknown" {
		return "authority"
	}
	if f.Authority == "exempt" {
		return "exempt"
	}
	if f.Authority == "license" {
		return "license"
	}
	// "pending" conveys no authority. Conditional brokerage is a distinct path.
	if f.Party == "foreign" {
		return "onward"
	}
	if f.Data == "omic" {
		return "omic"
	}
	if f.Agreement == "brokerage" {
		return "brokerage"
	}
	return "restricted"
}
