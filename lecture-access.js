"use strict";

const lectureSlideUrls = new Map([
  [1, "https://drive.google.com/file/d/1CzjpFxwekKqO1R6-v47EthETEW1eztl6/view?usp=drivesdk"],
  [2, "https://drive.google.com/file/d/11T28TFxKhkqnlFoz-qUta45Gu4nNoZ3r/view?usp=drivesdk"],
  [3, "https://drive.google.com/file/d/18F5I4wtzsTKtV9t3qEbAweCt5MuqlKRe/view?usp=drivesdk"],
  [4, "https://drive.google.com/file/d/1zv3etZrih-fq5t5O_0oWMZOMBRrVqbDM/view?usp=drivesdk"],
  [5, "https://drive.google.com/file/d/1HRi3xQrJnNRbPu_cHBj1ep621m9Sw_TB/view?usp=drivesdk"],
  [6, "https://drive.google.com/file/d/1IZPxcFEi3EWaf6h3aZYMiWCF1HdNBl0A/view?usp=drivesdk"],
  [7, "https://drive.google.com/file/d/1LXGn_bMXrhvgzevZ_nAQ6ry7IP_aGE38/view?usp=drivesdk"],
  [8, "https://drive.google.com/file/d/1WBd8JIHQDULKORqTHHPyFwMkwxRUqY05/view?usp=drivesdk"],
  [9, "https://drive.google.com/file/d/1ytJpWhhGPvnU9DOmksxR5HAulov6XYcW/view?usp=drivesdk"],
  [10, "https://drive.google.com/file/d/1DQd90nnXDbl5W1xCFQNRZOHDuI-nGK9l/view?usp=drivesdk"],
  [11, "https://drive.google.com/file/d/16tC9vRdjueTlhsSsiR3S5E8Rz2QEFxIS/view?usp=drivesdk"],
  [12, "https://drive.google.com/file/d/1fYihpXwZBZsUZ-D2WVB-7apvW1toE9Dq/view?usp=drivesdk"],
  [13, "https://drive.google.com/file/d/1UZPjtsdZJnRbr0ah7BU-F3W0247S7w7O/view?usp=drivesdk"],
  [14, "https://drive.google.com/file/d/1DmskbhvIj8XOXf5X_9LXn5dAno2T46Jm/view?usp=drivesdk"],
  [15, "https://drive.google.com/file/d/12tEl0uFTvdidFXWSXHMy_5eo_dFiKoL0/view?usp=drivesdk"],
  [16, "https://drive.google.com/file/d/1BiqIfkn-wbAI5Mlxa7q7vpQF7b9qeBCo/view?usp=drivesdk"],
  [17, "https://drive.google.com/file/d/1UgM5ITx_BO99u0gt7OB8dP-PZBGOYKhl/view?usp=drivesdk"],
  [18, "https://drive.google.com/file/d/1rtFon-1jLXQX2ETK5bUJ8Xh3QC8LnaaF/view?usp=drivesdk"],
  [19, "https://drive.google.com/file/d/17EvFEpadc7F6dywFggLzCHi9besWKHGZ/view?usp=drivesdk"],
  [20, "https://drive.google.com/file/d/1Lwset3C1UOMzi54PYmWXKXIr5IUHnKwB/view?usp=drivesdk"],
  [21, "https://drive.google.com/file/d/179ej-O9phUPIizpQUWEeIIde9iAR0HvC/view?usp=drivesdk"],
  [22, "https://drive.google.com/file/d/1mElqpf1ZEzgU0sQN8V-mluVklLT0BlUP/view?usp=drivesdk"],
  [23, "https://drive.google.com/file/d/1wEKuV1OXELqRolfoo3jwsr_ZkkfSHLKd/view?usp=drivesdk"],
  [24, "https://drive.google.com/file/d/1CBPuBMXyQUYcaKO955rEWWOHPQJn5BSA/view?usp=drivesdk"],
  [25, "https://drive.google.com/file/d/1cmj8pPmBRcpTjK5yIKi_5DzDhVuhJ7Fa/view?usp=drivesdk"],
  [26, "https://drive.google.com/file/d/1_U8KsfGuOXTJVRgK0cCfIvOD_K2AyonR/view?usp=drivesdk"],
  [27, "https://drive.google.com/file/d/1AYN5z9XI9MyktxavLMf3qi_vBMwo41bn/view?usp=drivesdk"],
  [28, "https://drive.google.com/file/d/18IrhS4jtqqONTY1Ndg_sttHYpemjVlHY/view?usp=drivesdk"],
  [29, "https://drive.google.com/file/d/11tcxGW5vvY6eCSfHVaxeNW6f_0eINAmc/view?usp=drivesdk"],
  [30, "https://drive.google.com/file/d/1d52QJLI01OyjTmtNXfA1cef1Q59fK-gj/view?usp=drivesdk"],
  [31, "https://drive.google.com/file/d/1uYVhXP2u-m9CFQmkexyWS9sYn_jYbQbM/view?usp=drivesdk"],
  [32, "https://drive.google.com/file/d/1c_odH2PZ-9vuPolzpMr3ManqFxDg7Tw0/view?usp=drivesdk"],
  [33, "https://drive.google.com/file/d/14FZBoy6_Pc_VsXLaANIzN28RecjfDj0S/view?usp=drivesdk"],
  [34, "https://drive.google.com/file/d/1kghE-6P6BNJ3doSi4xijrWoMphDyLQCU/view?usp=drivesdk"],
  [35, "https://drive.google.com/file/d/1Hru247evkczUgR1Hk6B0nhiHLYJ5RU_e/view?usp=drivesdk"],
]);

window.lectureSlideCitation = (id, title, pages, publicUrl) => {
  const label = title + (pages ? " · p. " + pages : "");
  const url = lectureSlideUrls.get(id) || (/^https:\/\//.test(publicUrl) ? publicUrl : "");
  if (url) return lectureExternalLink(url, label);
  const citation = document.createElement("span");
  citation.textContent = label;
  return citation;
};

function lectureExternalLink(url, label) {
  const link = document.createElement("a");
  link.href = url;
  link.textContent = label;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  return link;
}

window.lectureCourseLink = () => lectureExternalLink(
  "https://utol.ecc.u-tokyo.ac.jp/lms/course?idnumber=2026_0210_021M0004_01",
  "UTOLで「生化学・栄養学」の教材を探す"
);

window.lectureDriveLink = () => lectureExternalLink(
  "https://drive.google.com/drive/folders/171OKAwt2ZUwkzomrBh_KV5JgPZhhTlMF",
  "学年ドライブで講義資料を開く"
);
