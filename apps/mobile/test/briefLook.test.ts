import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { aqiLevel, dayPart, humidityLevel, uvLevel } from "../src/lib/briefLook";

describe("uvLevel", () => {
  test("follows the standard UV bands", () => {
    assert.deepEqual(uvLevel(0), { label: "Low", tone: "good" });
    assert.deepEqual(uvLevel(2.9), { label: "Low", tone: "good" });
    assert.deepEqual(uvLevel(3), { label: "Moderate", tone: "ok" });
    assert.deepEqual(uvLevel(6), { label: "High", tone: "warn" });
    assert.deepEqual(uvLevel(8), { label: "Very high", tone: "bad" });
    assert.deepEqual(uvLevel(11), { label: "Extreme", tone: "bad" });
  });
});

describe("aqiLevel", () => {
  test("follows the standard AQI bands", () => {
    assert.deepEqual(aqiLevel(40), { label: "Good", tone: "good" });
    assert.deepEqual(aqiLevel(51), { label: "Moderate", tone: "ok" });
    assert.deepEqual(aqiLevel(101), { label: "Poor", tone: "warn" });
    assert.deepEqual(aqiLevel(151), { label: "Unhealthy", tone: "bad" });
    assert.deepEqual(aqiLevel(201), { label: "Very poor", tone: "bad" });
  });
});

describe("humidityLevel", () => {
  test("flags dry and humid air, calls the middle comfortable", () => {
    assert.equal(humidityLevel(20).tone, "bad");
    assert.equal(humidityLevel(35).label, "Dry");
    assert.equal(humidityLevel(50).label, "Comfortable");
    assert.equal(humidityLevel(60).label, "Comfortable");
    assert.equal(humidityLevel(70).label, "Humid");
    assert.equal(humidityLevel(90).label, "Very humid");
  });
});

describe("dayPart", () => {
  test("day between 5 and 18, night otherwise", () => {
    const at = (h: number) => new Date(2026, 0, 1, h);
    assert.equal(dayPart(at(4)), "night");
    assert.equal(dayPart(at(5)), "day");
    assert.equal(dayPart(at(12)), "day");
    assert.equal(dayPart(at(17)), "day");
    assert.equal(dayPart(at(18)), "night");
    assert.equal(dayPart(at(23)), "night");
  });
});
