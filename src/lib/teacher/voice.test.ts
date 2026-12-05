import { describe, expect, it } from "vitest";
import { chooseKoreanVoice, voiceScore } from "./voice";

const v = (name: string, lang = "ko-KR", extra: { default?: boolean } = {}) => ({ name, lang, ...extra });

describe("chooseKoreanVoice", () => {
  it("한국어 음성이 없으면 null", () => {
    expect(chooseKoreanVoice([v("Samantha", "en-US"), v("Google US English", "en-US")])).toBeNull();
    expect(chooseKoreanVoice([])).toBeNull();
  });

  it("신경망 음성 > 구글 > 유나 > 그 밖", () => {
    const voices = [
      v("Microsoft Heami - Korean (Korean)"),
      v("Yuna"),
      v("Google 한국의"),
      v("Microsoft SunHi Online (Natural) - Korean (Korea)"),
    ];
    expect(chooseKoreanVoice(voices)?.name).toContain("SunHi");
    expect(chooseKoreanVoice(voices.slice(0, 3))?.name).toBe("Google 한국의");
    expect(chooseKoreanVoice(voices.slice(0, 2))?.name).toBe("Yuna");
  });

  it("같은 등급이면 여자 음성을 먼저", () => {
    const voices = [v("Microsoft InJoon Online (Natural) - Korean (Korea)"), v("Microsoft SunHi Online (Natural) - Korean (Korea)")];
    expect(chooseKoreanVoice(voices)?.name).toContain("SunHi");
    expect(voiceScore(voices[0])).toBeLessThan(voiceScore(voices[1]));
  });

  it("ko_KR 같은 밑줄 표기도 한국어로 본다", () => {
    expect(chooseKoreanVoice([v("한국어", "ko_KR")])?.name).toBe("한국어");
    expect(chooseKoreanVoice([v("Kokoro", "kok-IN")])).toBeNull();
  });
});
