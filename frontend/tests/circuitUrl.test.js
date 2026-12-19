import assert from "node:assert/strict";
import test from "node:test";
import { decodeCircuit, encodeCircuit } from "../src/circuitUrl.js";

test("share links preserve qubit count and normalized gates", () => {
  const circuit = {
    numQubits: 4,
    gates: [
      { name: "RX", target: 3, angle: Math.PI / 2 },
      { name: "CNOT", control: 3, target: 2 },
    ],
  };
  assert.deepEqual(
    decodeCircuit(encodeCircuit(circuit.numQubits, circuit.gates)),
    circuit,
  );
});

test("old shared links infer qubit count and survive '+' query decoding", () => {
  const legacy = Buffer.from(
    JSON.stringify([{ name: "X", target: 3, padding: "🙂" }]),
    "utf8",
  ).toString("base64");
  assert.ok(legacy.includes("+"), "fixture must contain a raw-base64 '+'");
  const queryValue = new URLSearchParams(`circuit=${legacy}`).get("circuit");
  assert.deepEqual(decodeCircuit(queryValue), {
    numQubits: 4,
    gates: [{ name: "X", target: 3 }],
  });
});

test("malformed or unsafe shared circuits are rejected", () => {
  assert.equal(decodeCircuit("not-base64!"), null);
  assert.equal(
    decodeCircuit(encodeCircuit(2, [{ name: "CNOT", control: 0, target: 0 }])),
    null,
  );
  assert.equal(
    decodeCircuit(encodeCircuit(1, [{ name: "RX", target: 0, angle: Infinity }])),
    null,
  );
});
