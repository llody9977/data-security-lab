//go:build js && wasm

package main

import "syscall/js"

func main() {
	screen := js.FuncOf(func(_ js.Value, a []js.Value) any {
		if len(a) != len(domains) {
			return "incomplete"
		}
		return Screen(Facts{a[0].String(), a[1].String(), a[2].String(), a[3].String(), a[4].String(), a[5].String()})
	})
	js.Global().Set("screenDSP", screen)
	js.Global().Call("dispatchEvent", js.Global().Get("Event").New("dspready"))
	select {}
}
