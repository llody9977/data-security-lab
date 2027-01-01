//go:build !js

package main

import (
	"encoding/json"
	"os"
	"strings"
)

// Omit stale follow-up answers. Missing keys default to "incomplete" in the
// review script, just as they do when passed to Screen directly.
func reviewGrid() map[string]string {
	grid := make(map[string]string)
	var values [len(domains)]string
	var visit func(int)
	visit = func(i int) {
		if i == len(values) {
			f := Facts{values[0], values[1], values[2], values[3], values[4], values[5]}
			if f.validReason() {
				grid[strings.Join(values[:], "/")] = Screen(f)
			}
			return
		}
		for _, x := range domains[i] {
			values[i] = x
			visit(i + 1)
		}
	}
	visit(0)
	return grid
}

func main() {
	if err := json.NewEncoder(os.Stdout).Encode(reviewGrid()); err != nil {
		panic(err)
	}
}
