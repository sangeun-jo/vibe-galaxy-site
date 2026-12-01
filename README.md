# Vibe Galaxy

만들기 전에 물어보는 앱 시장 지도 · *Check the market before you build.*

- 한국어: https://sangeun-jo.github.io/vibe-galaxy-site/
- English: https://sangeun-jo.github.io/vibe-galaxy-site/en/

Show HN에 최근 6개월간 출시된 앱을 은하·버블차트·급상승 목록으로 보여 주고, 아이디어를 입력하면 비슷한 앱이 있는지 진단합니다.
Browse the last 6 months of Show HN launches as a galaxy, a market map and a trending list, and check whether your app idea already exists.

- 데이터 / Data: [HN Algolia API](https://hn.algolia.com/api) (Show HN, ▲5+)
- 배포 / Deploy: GitHub Actions가 push와 6시간마다 `vg-snapshot.json`을 만들어 Pages에 배포합니다. 페이지는 스냅샷을 먼저 읽고, 브라우저에서 HN API에 연결되면 신규 출시를 60초마다 받아옵니다.
- 진단은 키워드 유사도(TF-IDF)와 규칙 기반이며, 특허·상표 판단이 아닙니다. The check uses keyword similarity and rules; it is not a patent or trademark assessment.

로컬 실행 / Run locally: open `index.html`. To build a snapshot: `node scripts/build-snapshot.mjs .`
