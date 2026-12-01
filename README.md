# Vibe Galaxy

만들기 전에 물어보는 앱 시장 지도. Show HN에 최근 6개월간 출시된 앱을 은하·버블차트·급상승 목록으로 보여 주고, 아이디어를 입력하면 비슷한 앱이 있는지 진단합니다.

- 데이터: [HN Algolia API](https://hn.algolia.com/api) (Show HN, 포인트 5 이상)
- 배포: GitHub Actions가 push와 6시간마다 `vg-snapshot.json`을 만들어 Pages에 배포합니다. 페이지는 스냅샷을 먼저 읽고, 브라우저에서 HN API에 연결되면 신규 출시를 60초마다 받아옵니다.
- 진단은 키워드 유사도(TF-IDF)와 규칙 기반이며, 특허·상표 판단이 아닙니다.

로컬 실행: `index.html`을 브라우저로 열면 됩니다. 스냅샷을 직접 만들려면 `node scripts/build-snapshot.mjs .`
