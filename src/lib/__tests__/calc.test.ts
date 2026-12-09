import { describe, it, expect } from "@jest/globals";
import { setVolume, totalVolume, estimate1RM, isPR, detectSessionPR } from "../calc";
import { fmtNum, fmtK, parseNum, fmtHMS } from "../format";

describe("volume", () => {
  it("beban × reps", () => expect(setVolume({ weight: 35, reps: 10 })).toBe(350));
  it("Each dikali 2", () => expect(setVolume({ weight: 15, reps: 10, each: true })).toBe(300));
  it("beban atau reps kosong = 0", () => {
    expect(setVolume({ weight: 0, reps: 10 })).toBe(0);
    expect(setVolume({ weight: 20, reps: NaN })).toBe(0);
  });
  it("hanya set yang dicentang yang dihitung", () => {
    expect(
      totalVolume([
        { weight: 20, reps: 10, done: true },
        { weight: 20, reps: 10, done: false },
      ]),
    ).toBe(200);
  });
  it("volume Lat Pulldown recap (35 × 10, 9, 9)", () => {
    expect(totalVolume([{ weight: 35, reps: 10 }, { weight: 35, reps: 9 }, { weight: 35, reps: 9 }])).toBe(980);
  });
});

describe("Est. 1RM (Epley)", () => {
  it("Lat Pulldown 35 × 10 = 46,7", () => expect(estimate1RM(35, 10)).toBeCloseTo(46.67, 2));
  it("Flat DB Press 17,5 × 8 = 22,2", () => expect(estimate1RM(17.5, 8)).toBeCloseTo(22.17, 2));
  it("input tidak valid = 0", () => expect(estimate1RM(0, 5)).toBe(0));
});

describe("deteksi PR", () => {
  const prev = [
    { weight: 15, reps: 8 },
    { weight: 15, reps: 10 },
  ];
  it("tanpa riwayat bukan PR", () => expect(isPR({ weight: 20, reps: 5 }, [])).toBe(false));
  it("beban lebih tinggi pada reps sama", () => expect(isPR({ weight: 17.5, reps: 8 }, prev)).toBe(true));
  it("beban lebih tinggi dengan reps lebih rendah tapi 1RM lebih tinggi", () => {
    expect(isPR({ weight: 22, reps: 6 }, prev)).toBe(true);
  });
  it("sama persis bukan PR", () => expect(isPR({ weight: 15, reps: 10 }, prev)).toBe(false));
  it("lebih ringan bukan PR", () => expect(isPR({ weight: 12.5, reps: 10 }, prev)).toBe(false));
  it("reps lebih banyak pada beban sama = Est. 1RM naik = PR", () => {
    expect(isPR({ weight: 15, reps: 12 }, prev)).toBe(true);
  });
  it("hanya satu set terbaik per gerakan per sesi", () => {
    const idx = detectSessionPR(
      [
        { weight: 17.5, reps: 8 },
        { weight: 17.5, reps: 6 },
        { weight: 15, reps: 10 },
      ],
      prev,
    );
    expect(idx).toBe(0);
  });
  it("tidak ada PR -> null", () => expect(detectSessionPR([{ weight: 10, reps: 10 }], prev)).toBeNull());
});

describe("format angka Indonesia", () => {
  it("koma desimal", () => expect(fmtNum(37.5)).toBe("37,5"));
  it("titik ribuan", () => expect(fmtNum(6420)).toBe("6.420"));
  it("bilangan bulat tanpa desimal", () => expect(fmtNum(35)).toBe("35"));
  it("label ribu", () => expect(fmtK(28910)).toBe("28,9k"));
  it("input menerima titik dan koma", () => {
    expect(parseNum("37,5")).toBe(37.5);
    expect(parseNum("37.5")).toBe(37.5);
    expect(parseNum("")).toBeNaN();
  });
  it("durasi j:mm:ss", () => expect(fmtHMS(4921)).toBe("1:22:01"));
});

import { previousText, sessionVolume } from "../summary";

describe("ringkasan sesi", () => {
  it("acuan sesi lalu", () => {
    const w = (weight: number, reps: number) => ({ weight, reps, seconds: 0, each: 0, kind: "weight" as const });
    expect(previousText([w(30, 10), w(30, 10), w(30, 8)])).toBe("30 kg × 10, 10, 8");
    expect(previousText([w(10, 13), w(10, 8), w(13, 10)])).toBe("10 kg × 13, 8 · 13 kg × 10");
    expect(previousText([{ weight: 15, reps: 10, seconds: 0, each: 1, kind: "weight" }])).toBe("15 kg each × 10");
    expect(previousText([{ weight: 0, reps: 0, seconds: 60, each: 0, kind: "time" }, { weight: 0, reps: 0, seconds: 45, each: 0, kind: "time" }])).toBe("60, 45 dtk");
    expect(previousText([])).toBeNull();
  });
  it("volume sesi mengabaikan set durasi dan menghitung Each", () => {
    expect(
      sessionVolume([
        { weight: 15, reps: 10, each: 1, kind: "weight" },
        { weight: 40, reps: 10, each: 0, kind: "weight" },
        { weight: 0, reps: 0, each: 0, kind: "time" },
      ]),
    ).toBe(700);
  });
});
