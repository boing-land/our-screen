import TV_CSS from './tv.css';
import PHONE_CSS from './phone.css';
// Our Screen (Cloudflare Worker). One set of pages, two looks: /tv (1920x1080, Fire TV remote) and /m (phone).
// Free for personal use (PolyForm Noncommercial 1.0.0). Made at boing.land. Movie data from TMDB; where-to-watch data from JustWatch via TMDB.
const BASE_SERVICES = [
  { id: 'netflix', name: 'Netflix', p: [8, 1796], logo: '/rK1KljqmbvO9HQa1PBFLILWah72.png' },
  { id: 'hbomax', name: 'HBO Max', p: [1899], logo: '/skypuy7SXuugIQeYg0IglmzoKaS.png' },
  { id: 'hulu', name: 'Hulu', p: [15], logo: '/44uAnmSqvA4yBOdbPWN8YgQHjWm.png' },
  { id: 'appletv', name: 'Apple TV', p: [350], logo: '/v9SnyvYt0U3KGgBH3Sbh3z4yODe.png' },
  { id: 'prime', name: 'Prime Video', p: [9, 2100], logo: '/gMZdpavHmxFNnLpMHwVxfqeux2g.png' },
  { id: 'paramount', name: 'Paramount+', p: [2303, 2616], logo: '/4N4BMd0Mm0kHAmF7RZgL5lW3cwc.png' },
  { id: 'peacock', name: 'Peacock', p: [386, 387], logo: '/a1UIdq5BrkcAxnxcUhFsNbXnxeu.png' },
  { id: 'britbox', name: 'BritBox', p: [151], logo: '/eZeWGG6DDIi4Kmu1z9RfTeZtqZX.png' },
  { id: 'disney', name: 'Disney+', p: [337], logo: '/5eZ872CghnHFLB1j8grszbrx0dx.png' },
  { id: 'pbs', name: 'PBS', p: [209], logo: '/kwKCUFjKjq1GlZeIjImBV62IypB.png' },
];
let SERVICES = BASE_SERVICES.slice();
const BASE_NEWS = [
  { id: 'cbsnews', name: 'CBS News', area: 'National', img: 'https://assets1.cbsnewsstatic.com/hub/i/2022/01/22/4fc70efe-a2d7-4eb3-8f23-05db514ef3bb/news-slate-stream.jpg' },
  { id: 'abcnews', name: 'ABC News', area: 'National', img: 'https://s.abcnews.com/images/US/abc_news_default_2000x2000_update_16x9_992.jpg' },
  { id: 'nbcnews', name: 'NBC News NOW', area: 'National', img: 'https://commons.wikimedia.org/wiki/Special:FilePath/NBC_News_(2023).svg', contain: true },
  { id: 'bbcnews', name: 'BBC News', area: 'World', img: 'https://upload.wikimedia.org/wikipedia/commons/6/62/BBC_News_2019.svg', contain: true },
  // YouTube opens its own app on the Fire Stick (free version). No LIVE badge.
  { id: 'youtube', name: 'YouTube', area: 'Various', sub: 'App', nolive: true, img: 'https://commons.wikimedia.org/wiki/Special:FilePath/YouTube_Logo_2017.svg', contain: true },
];
let NEWS = BASE_NEWS.slice();
const LOGO = '<svg class="lgo" aria-hidden="true" viewBox="22 20 249 303"><path fill="#fff" fill-rule="evenodd" d="M31.9 322.2C29.8 321.4 29 320.9 27.7 319.7C26.3 318.4 25.2 316.7 24.3 314.7L23.6 313.1L23.6 288.2C23.5 270.8 23.6 262.9 23.8 261.8C23.9 260.8 24.5 259.1 25.2 257.8C26.1 255.9 26.6 255.1 28.3 253.4C30.6 251.1 31 250.9 38.2 247.9C40.8 246.8 43.5 245.7 44.2 245.3C45 245 46.8 244.2 48.4 243.6C51.4 242.3 53.8 241.3 56.2 240.2C57.1 239.8 57.8 239.5 57.9 239.5C58 239.5 60 238.6 62.3 237.6C64.7 236.5 67.5 235.3 68.6 234.9C69.7 234.4 71.4 233.7 72.2 233.3C75.1 232 84.1 228.1 85.9 227.4C86.8 227 87.7 226.6 87.9 226.5C88 226.4 88.8 226.1 89.6 225.8C90.5 225.4 92.1 224.7 93.2 224.2C94.3 223.7 95.4 223.2 95.5 223.2C95.5 223.2 96 223.1 96.4 222.9C96.8 222.6 99.4 221.5 102.2 220.2C105.1 219 108.2 217.6 109.1 217.1C110.8 216.4 111.4 216.1 114.4 214.8C115 214.5 116 214 116.6 213.8C117.1 213.5 118.9 212.8 120.4 212.1C121.9 211.5 123.5 210.8 123.9 210.6C124.3 210.5 125.2 210.1 125.8 209.8C126.5 209.5 127.5 209 128.1 208.8C128.6 208.5 129.9 208 130.8 207.6C131.6 207.3 132.8 206.8 133.3 206.5C133.8 206.2 134.3 206 134.5 206C134.6 206 135.7 205.6 136.8 205C138 204.5 139.1 204 139.3 204C139.5 204 139.8 203.9 139.9 203.8C140 203.6 141.6 202.9 143.3 202.1C145.1 201.4 146.7 200.7 146.9 200.5C147.6 200.2 150.2 199 150.3 199C150.4 199 151.3 198.6 152.3 198.1C153.9 197.4 157.3 195.9 160.9 194.5C161.6 194.2 162.6 193.7 163.2 193.5C163.7 193.2 164.2 193 164.3 193C164.4 193 165.4 192.6 166.4 192.1C167.5 191.6 168.9 191 169.4 190.7C172.4 189.4 173 189.2 174.1 188.6C174.8 188.3 175.9 187.8 176.6 187.5C177.3 187.2 178.2 186.8 178.6 186.6C179.6 186.2 181.2 185.5 183.1 184.6C183.9 184.3 185 183.8 185.5 183.5C186.1 183.2 186.6 183 186.7 183C186.9 183 188 182.5 189.2 182C193.2 180.1 194.2 179.6 198.1 178C199.5 177.4 201.1 176.7 201.7 176.5C202.2 176.2 202.8 176 202.8 176C202.9 176 204 175.5 205.2 175C207.5 173.9 208.9 173.3 210.6 172.5C211.1 172.3 212 171.9 212.5 171.7C213 171.5 214.1 171 215 170.6C215.9 170.3 217.1 169.7 217.7 169.5C218.2 169.2 218.7 169 218.8 169C218.9 169 220.1 168.5 221.4 167.8C222.8 167.2 224.4 166.5 225 166.2C226.7 165.5 227.8 165 228.9 164.5C229.4 164.3 230.4 163.8 231.1 163.5C231.7 163.2 232.4 163 232.6 163C232.7 163 233.3 162.8 233.9 162.5C234.4 162.2 235 162 235.1 162C235.2 162 235.8 161.8 236.5 161.5C237.1 161.2 238.1 160.7 238.8 160.4C239.4 160.2 240.3 159.7 240.8 159.5C241.3 159.2 241.8 159 242 159C242.1 159 243.2 158.6 244.3 158C245.4 157.4 246.4 157 246.5 157C247 157 253.4 153.9 254 153.3C254.2 153.2 254.5 153 254.6 153C255.4 153 263 146 263 145.2C263 145 263.2 144.7 263.4 144.5C264.1 143.7 265.9 139.8 266.4 137.6C267.2 134.5 267.5 129.6 266.9 127C266.2 123.9 266.2 123.8 266.4 123.8C266.8 123.8 267.9 125.3 268.8 127.5C270.5 131.3 270.5 130.4 270.5 170.4C270.5 193.3 270.4 206.6 270.2 208C269.3 215.7 264 222.2 255.2 226.5C254.4 226.9 253.4 227.4 253.2 227.5C253 227.6 251.8 228.1 250.5 228.6C249.2 229.1 248 229.6 247.8 229.8C247.1 230.2 243 232 242.8 232C242.8 232 241.3 232.7 239.7 233.5C238 234.3 236.4 235 236 235.1C235.7 235.2 233.7 236.1 231.6 237.1C229.6 238 227 239.1 226 239.6C225 240 223.9 240.5 223.6 240.6C223.3 240.8 220.3 242.2 216.9 243.6C213.4 245.1 209.4 246.9 208 247.6C206.6 248.2 202.4 250.1 198.8 251.7C195.1 253.4 190.8 255.3 189.1 256.1C187.5 256.8 184.4 258.2 182.2 259.1C176.3 261.7 173.6 262.9 167.5 265.7C166.8 266 164.2 267.2 161.8 268.2C159.3 269.3 156.6 270.5 155.8 270.9C151.6 272.9 148.5 274.3 147 274.9C144.4 275.9 135.1 280 134.9 280.3C134.7 280.4 133.3 281 131.6 281.7C130 282.4 128.4 283.1 128.1 283.2C123.4 285.3 121.8 286 121.7 286C121.6 286 120.3 286.6 118.8 287.3C117.3 288 115.6 288.8 115 289.1C114.4 289.3 113.2 289.9 112.4 290.2C111.5 290.6 110.3 291.2 109.6 291.5C108.9 291.8 108 292.2 107.6 292.4C107.2 292.6 105.6 293.2 104.1 293.9C102.6 294.5 101.1 295.2 100.8 295.4C100.5 295.6 100.1 295.8 100 295.8C99.8 295.8 99.2 296 98.7 296.2C98.1 296.5 96.3 297.4 94.6 298.1C93 298.9 90.8 299.9 89.9 300.3C88.9 300.7 87.3 301.4 86.4 301.9C85.4 302.3 84.1 302.9 83.4 303.2C82.8 303.5 81.8 304 81.2 304.2C79.4 305 77.2 306 76.6 306.3C75.3 306.8 67.8 310.1 67.1 310.4C66.7 310.6 65.9 310.9 65.2 311.2C64.6 311.5 63.3 312.1 62.2 312.6C61.2 313 59.5 313.8 58.5 314.2C56.8 315 56 315.3 53.6 316.4C52.7 316.8 51.3 317.4 47.9 318.9C46.4 319.5 44.4 320.4 43.5 320.8C40.2 322.3 38.6 322.8 35.9 322.7C34 322.7 33 322.6 31.9 322.2ZM58 292.4C59.6 291.8 61.7 291 62.8 290.6C63.8 290.1 65.4 289.5 66.2 289.2C70.4 287.6 71.2 287 72.3 285.3L73 284.2L73 272.7L73 261.3L72.2 260.4C71.2 259.3 70.3 258.8 69.1 258.8C68.3 258.8 65.3 259.7 63.1 260.6C62.6 260.9 60.1 261.9 57.7 262.9C52.8 264.9 51.8 265.5 50.7 267.2L50 268.4L50 279.6L50 290.9L50.6 291.8C51.5 293 53.1 293.8 54.2 293.6C54.7 293.6 56.4 293 58 292.4ZM108 270.5C110.6 269.4 113.9 268 115.3 267.5C118.6 266.2 119.3 265.7 120.3 264.3L121.1 263.1L121.1 251.7L121.1 240.3L120.4 239.3C118.7 236.9 117.1 236.9 111.9 239.3C110.2 240 104.3 242.4 102.1 243.2C100.7 243.7 99.2 245 98.5 246.3C98 247.4 98 247.8 98 258.2C98 270.3 98 270 99.7 271.6C101.3 273 102.2 272.9 108 270.5ZM153 250.4C153.9 250.1 156.4 249 158.6 248.1C160.8 247.1 163.5 246 164.5 245.6C166.7 244.8 168 243.7 168.7 242.2C169.2 241.1 169.2 240.7 169.2 230.2L169.2 219.3L168.5 218.3C166.8 215.7 165.6 215.7 160.3 217.8C158.1 218.6 156.1 219.4 155.8 219.6C155.4 219.8 154.8 220 154.4 220.1C153.4 220.3 151.3 221.2 149.6 222C148.3 222.8 147.6 223.4 146.8 224.8C146.3 225.7 146.2 225.8 146.2 237.1L146.2 248.5L146.9 249.3C148.5 251.1 150.2 251.4 153 250.4ZM203.2 228.1C205.1 227.3 208.3 226 210.3 225.2C214.5 223.5 215.2 223.2 216.1 222.1C217.6 220.2 217.6 220.7 217.6 208.7C217.6 197.9 217.5 197.8 217 196.9C216.1 195.4 215.4 195 213.6 195C212.5 195 211.6 195.2 210.9 195.5C210.3 195.7 208.5 196.5 206.8 197.1C205 197.8 203.4 198.5 203.1 198.7C202.9 198.9 202.5 199 202.3 199C202.1 199 201.5 199.2 200.9 199.5C200.3 199.7 199.3 200.2 198.5 200.6C196.7 201.3 195.6 202.3 195 203.6C194.5 204.6 194.4 204.9 194.5 215.6C194.5 227.2 194.6 227.6 195.7 228.6C197.4 230.1 198.6 230 203.2 228.1ZM61.5 166.9C59.2 165.7 57.8 164.9 57.2 164.5C56.8 164.2 56.5 164 56.4 164C56.3 164 56 163.8 55.8 163.7C55.6 163.5 54.6 162.9 53.5 162.3C51.5 161.3 50.6 160.7 49.2 159.9C48.4 159.4 43.7 156.7 41.9 155.7C39.1 154.1 37.9 153.3 35.9 151.7C29.6 146.7 26.2 142 24.3 135.9C23.7 133.8 23.6 133.3 23.6 129.6C23.7 126.1 23.7 125.4 24.2 124C26.2 118.2 27.8 115.8 31.5 113C34.2 111 39.5 108.4 41.8 107.9C42.1 107.8 43.2 107.6 44.1 107.4C46.7 106.7 52.6 106.7 55.8 107.4C58.8 108 62.3 108.8 62.7 109.1C63.1 109.4 63.1 166.5 62.7 166.9C62.3 167.3 62.3 167.3 61.5 166.9ZM206.9 162C202.6 159.9 199 158.3 194.6 156.4C194.2 156.2 193.1 155.7 192.2 155.3C191.4 154.9 189.8 154.2 188.9 153.8C186.6 152.7 185.4 152.2 184 151.5C183.4 151.3 182.2 150.7 181.4 150.4C180.6 150 179.4 149.5 178.8 149.2C178.2 149 177.2 148.5 176.6 148.2C173.1 146.7 170.5 145.5 168.6 144.6C167.9 144.3 167.3 144 167.2 144C167.1 144 165.9 143.5 164.6 142.8C162.3 141.8 161.4 141.4 159.1 140.4C157.1 139.5 151.3 136.8 147.6 135C145.5 134 143.4 133 139.8 131.6C138.6 131.1 137.2 130.5 136.6 130.3C133.4 128.8 132.7 128.5 131.5 127.9C129.2 126.9 126.6 125.7 126.2 125.5C125.9 125.3 123.7 124.3 121.2 123.2C118.7 122.1 116.1 120.9 115.4 120.6C111.3 118.7 109.6 118 107.1 116.9C105.6 116.2 103.7 115.4 102.9 115C86.2 107.4 67.7 99.5 62.5 97.7C57.2 95.9 55.8 95.6 50.6 95.7C45.6 95.7 44 95.9 40.3 97.1C38.1 97.9 34.7 99.6 32.9 101C30.1 103 26.3 108.1 25.1 111.2C24.4 112.9 23.8 113.8 23.5 113.6C23.2 113.4 23.2 42.9 23.5 40.7C24.4 34.4 28.5 28.6 34.4 25.3C35.4 24.7 36.5 24.2 36.8 24.1C37.1 24 37.5 23.8 37.7 23.7C38.3 23.2 41.1 22.4 44.1 21.8C49.8 20.8 55.3 21.3 61.4 23.3C63 23.9 64.6 24.5 64.9 24.7C65.1 24.8 65.5 25 65.7 25C65.9 25 66.5 25.2 67.1 25.5C67.7 25.8 69.4 26.5 70.9 27.1C73.8 28.4 74.6 28.7 78 30.3C82.3 32.3 84.4 33.2 84.7 33.3C84.8 33.3 85.4 33.5 86 33.8C86.6 34.1 87.5 34.5 87.9 34.6C88.3 34.8 89.5 35.3 90.5 35.8C92.9 36.8 94.9 37.7 98.7 39.5C100.3 40.3 101.8 41 101.9 41C102 41 103 41.4 104.1 42C107 43.4 111.1 45.3 113.1 46.3C116.5 47.8 118.1 48.5 118.6 48.7C118.9 48.9 119.7 49.2 120.5 49.6C121.3 49.9 122.4 50.4 123.1 50.7C123.8 51 124.7 51.4 125.1 51.6C125.5 51.8 126.7 52.3 127.6 52.8C128.6 53.2 130.6 54.1 132 54.8C133.4 55.5 135.5 56.5 136.6 57C137.7 57.5 139.2 58.2 140 58.6C140.8 58.9 141.9 59.4 142.5 59.7C146.1 61.3 147.3 61.8 151.9 64C153.4 64.7 154.6 65.3 154.6 65.2C154.7 65.2 155.7 65.7 156.8 66.2C157.9 66.7 160.8 68.1 163.1 69.1C168.7 71.7 176.9 75.5 180.5 77.2C182.1 77.9 184.8 79.2 186.5 80C188.1 80.8 191.1 82.2 193 83C198 85.2 213.4 92.3 220.9 96C222.2 96.7 225 97.9 227 98.8C231.6 100.9 233.5 101.7 238.1 104C240.2 105 242.3 106 242.9 106.2C243.4 106.5 245.8 107.6 248.1 108.8C251.8 110.6 252.6 111 254.6 112.8C257.3 115.3 259.4 117.8 260.3 119.7C260.7 120.5 261.2 121.5 261.4 121.9C261.9 122.8 262.8 127.2 262.8 128.9C262.8 134 259.5 139.6 254.1 143.4C253.4 144 251.7 145 251.6 145C251.5 145 250.7 145.4 249.8 145.9C248.8 146.3 246.8 147.2 245.3 147.9C243.8 148.5 242.3 149.2 241.9 149.4C241.5 149.6 240.4 150 239.5 150.4C238.6 150.7 237.5 151.2 237.1 151.4C236.7 151.6 235.6 152 234.8 152.4C233.9 152.8 232.4 153.4 231.6 153.8C227.9 155.4 226.7 156 226.4 156C226.3 156 225.7 156.2 225 156.5C224.4 156.8 223.5 157.2 223.1 157.4C222.7 157.5 221.7 158 220.9 158.4C220.1 158.7 218.9 159.3 218.3 159.5C217.7 159.8 216.7 160.2 216.1 160.5C215.4 160.8 214.4 161.3 213.9 161.5C213.3 161.7 212.3 162.2 211.7 162.5C210 163.2 209.2 163.1 206.9 162ZM211 140.1C212.1 139.7 212.6 139.1 213.1 137.9C213.4 137.2 213.5 135.4 213.5 126.5C213.5 116.6 213.5 115.9 213 114.7C212.1 112.3 210.9 111.5 204.5 108.9C202.9 108.3 200.4 107.3 198.9 106.7C194.3 104.9 191.9 105.3 190.7 107.9C190.3 108.8 190.3 109.7 190.3 119.5C190.3 125.8 190.4 130.5 190.5 131C190.6 131.5 191.1 132.4 191.6 132.9C192.6 134.1 193.5 134.6 200.1 137.1C203.3 138.4 204.4 138.8 205.6 139.4C208.1 140.5 209.6 140.7 211 140.1ZM162.8 118.4C163.2 118.2 164 117.6 164.5 117.1L165.4 116.2L165.4 104.4L165.4 92.6L164.7 91.5C163.7 90.2 162.8 89.5 160.5 88.6C159.5 88.1 156.5 86.9 154 85.8C148.1 83.3 147 82.9 145.7 83.3C144.6 83.6 143.4 84.5 142.8 85.6C142.4 86.3 142.4 87.5 142.5 97.6C142.5 108.1 142.6 108.9 143 109.8C143.8 111.3 145.1 112.1 149 113.7C151 114.4 152.8 115.2 153.1 115.4C153.4 115.6 153.8 115.8 154 115.8C154.2 115.8 155.7 116.3 157.3 117C159.7 118.1 160.9 118.6 161.8 118.7C161.9 118.7 162.3 118.6 162.8 118.4ZM114.9 96.5C115.9 96.1 116.7 95.3 117.2 94.2C117.6 93.4 117.7 92.2 117.6 82.5C117.5 75.4 117.4 71.3 117.2 70.6C117 69.9 116.5 69.1 115.9 68.5C115 67.6 114.1 67.2 109.5 65.3C106.5 64.2 103.5 63 102.8 62.6C99 61 97.7 60.9 96.1 62.1C94.3 63.5 94.3 63.6 94.3 75.7C94.3 85.9 94.3 86.5 94.8 87.6C95.3 88.7 96.6 90.1 97.6 90.5C97.9 90.6 99.2 91.1 100.5 91.6C102.8 92.5 105.8 93.8 106.9 94.2C112.5 96.8 113.5 97 114.9 96.5ZM67.6 75.3C68.2 74.9 68.9 74.1 69.2 73.5L69.8 72.4L69.7 61.5C69.5 46.1 70.5 47.6 57.5 44C49.8 41.9 49.5 41.8 47.9 43.3C46.1 44.8 46.1 44.6 46.1 57C46.1 67.9 46.1 68.1 46.7 69.1C47 69.7 47.5 70.4 47.8 70.7C48.5 71.3 50.3 72.2 50.9 72.2C51.1 72.2 52 72.5 52.9 72.7C56.4 73.8 63.2 75.8 64 76C65.3 76.3 66.5 76 67.6 75.3Z"/></svg>';
const IMG = 'https://image.tmdb.org/t/p/';
let TZ = 'America/New_York'; // set from Settings (the phone's own time zone) on every request
const APP_ID = 'land.boing.ourscreen.open'; // the Fire Stick app's id (see firestick/build.ps1)
const allp = () => SERVICES.flatMap((s) => s.p).join('|');
const FLUFF = [10762, 10763, 10764, 10766, 10767];
const GENRES = { 28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Science fiction', 53: 'Thriller', 10752: 'War', 37: 'Western', 10759: 'Action', 10762: 'Kids', 10763: 'News', 10764: 'Reality', 10765: 'Sci-fi', 10766: 'Soap', 10767: 'Talk', 10768: 'Politics', 10770: 'TV movie' };
let CSS = { tv: '', m: '' };
const COUNTRIES = [['US', 'United States', 'en'], ['GB', 'United Kingdom', 'en'], ['CA', 'Canada', 'en'], ['AU', 'Australia', 'en'], ['IE', 'Ireland', 'en'], ['NZ', 'New Zealand', 'en'], ['DK', 'Denmark', 'da'], ['SE', 'Sweden', 'sv'], ['NO', 'Norway', 'no'], ['FI', 'Finland', 'fi'], ['IS', 'Iceland', 'is'], ['FR', 'France', 'fr'], ['DE', 'Germany', 'de'], ['NL', 'Netherlands', 'nl'], ['BE', 'Belgium', 'nl'], ['ES', 'Spain', 'es'], ['IT', 'Italy', 'it'], ['MX', 'Mexico', 'es'], ['KR', 'South Korea', 'ko'], ['JP', 'Japan', 'ja'], ['IN', 'India', 'hi'], ['CN', 'China', 'zh']];
const DEF_OC = ['US', 'GB'];
const langsOf = (oc) => [...new Set(COUNTRIES.filter((x) => oc.includes(x[0])).map((x) => x[2]))];
// The superhero switch (Settings). Since 18 Dec 2026 it covers Marvel, DC and everything TMDB tags as a superhero title, not Marvel alone.
// HERO_CO_M and HERO_CO_T are the Marvel and DC companies on TMDB (films, shows); HERO_KW is the superhero keyword and two related ones.
const HERO_CO_M = '420|7505|19551|9993|128064|429|184898', HERO_CO_T = '420|7505|38679|9993|429|184898', HERO_KW = '9715|180547|229266';
// The list of blocked titles sits in KV marvel:ids for 7 days. It is only read here. It is rebuilt in a request of its own
// (/api/herowarm, asked for by a hidden image on Home), never inside a page: the rebuild takes up to 36 TMDB lookups.
async function marvelIds(env) {
  const had = await env.UI.get('marvel:ids', 'json').catch(() => null);
  return { ids: had && Array.isArray(had.ids) ? had.ids : [], stale: !(had && had.v === 2 && Date.now() - (had.at || 0) < 7 * 864e5) };
}
async function heroBuild(env) {
  const ids = new Set();
  const pull = async (kind, par, pages) => { for (let p = 1; p <= pages; p++) { const d = await tmdb(env, '/discover/' + kind, { ...par, sort_by: 'popularity.desc', include_adult: 'false', page: p }).catch(() => null); const rs = (d && d.results) || []; for (const x of rs) ids.add(kind + ':' + x.id); if (rs.length < 20) break; } };
  await Promise.all([pull('movie', { with_companies: HERO_CO_M }, 10), pull('movie', { with_keywords: HERO_KW }, 16), pull('tv', { with_companies: HERO_CO_T }, 4), pull('tv', { with_keywords: HERO_KW }, 6)]);
  if (ids.size > 20) await env.UI.put('marvel:ids', JSON.stringify({ v: 2, at: Date.now(), ids: [...ids] }));
  return ids.size;
}
const isMarvel = (x, env) => !!(env.MARVEL && x && x.id && env.MARVEL.has((x.kind || x.media_type || 'movie') + ':' + x.id));
function okOrigin(x, env) {
  if (isMarvel(x, env)) return false;
  if (env.NOANIM) { const g = x.genre_ids || (x.genres || []).map((y) => y.id); if (g && g.includes(16)) return false; }
  if (env.NOREAL) { const g = x.genre_ids || (x.genres || []).map((y) => y.id); if (g && g.includes(10764)) return false; }
  const oc = env.OC;
  if (!oc) return true;
  if (!langsOf(oc).includes(x.original_language)) return false;
  return !(x.origin_country && x.origin_country.length) || x.origin_country.some((k) => oc.includes(k));
}
const PROV = new Map();

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const day = (d) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
const addDays = (n) => day(new Date(Date.now() + n * 864e5));
const clock = () => new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date());
const svc = (id) => SERVICES.find((s) => s.id === id) || BASE_SERVICES.find((s) => s.id === id);
const svcByProvider = (pid) => SERVICES.find((s) => s.p.includes(pid));
const nameOf = (x) => x.title || x.name;
const yearOf = (x) => (x.release_date || x.first_air_date || '').slice(0, 4);
const genreOf = (x) => (x.genre_ids || (x.genres || []).map((g) => g.id)).map((g) => GENRES[g]).filter(Boolean).filter((g, i, a) => a.indexOf(g) === i).slice(0, 2).join(' · ');

const MEMO = new Map();
function tmdb(env, path, params = {}) {
  const u = new URL('https://api.themoviedb.org/3' + path);
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, v);
  const key = u.toString();
  const hit = MEMO.get(key);
  if (hit && Date.now() - hit.t < 3600e3) return hit.p;
  u.searchParams.set('api_key', env.TMDB_KEY);
  const p = fetch(u, { cf: { cacheTtl: 10800, cacheEverything: true } }).then((r) => { if (!r.ok) throw new Error('TMDB ' + r.status + ' ' + path); return r.json(); });
  if (MEMO.size > 3000) MEMO.clear();
  MEMO.set(key, { t: Date.now(), p });
  p.catch(() => MEMO.delete(key));
  return p;
}

async function disco(env, kind, f, sid, page = 1, explicit = false) {
  if (env.OC && !explicit) {
    if (f.with_origin_country) {
      const keep = String(f.with_origin_country).split('|').filter((k) => env.OC.includes(k));
      if (!keep.length) return [];
      f = { ...f, with_origin_country: keep.join('|') };
    } else f = { ...f, with_origin_country: env.OC.join('|') };
    if (!f.with_original_language) f = { ...f, with_original_language: langsOf(String(f.with_origin_country).split('|')).join('|') };
  }
  const q = { watch_region: 'US', with_watch_providers: sid ? svc(sid).p.join('|') : allp(), with_watch_monetization_types: 'flatrate|free|ads', sort_by: 'popularity.desc', include_adult: 'false', language: 'en-US', page };
  if (kind === 'tv') q.without_genres = FLUFF.filter((g) => !(g === 10764 && env.NOREAL === false)).join(',');
  if (env.NOANIM && !explicit) { q.without_genres = [q.without_genres, f.without_genres, '16'].filter(Boolean).join(','); f = { ...f, without_genres: q.without_genres }; }
  if (env.NOMARVEL) { if (!f.with_companies) q.without_companies = kind === 'tv' ? HERO_CO_T : HERO_CO_M; if (!f.with_keywords) q.without_keywords = HERO_KW; }
  const d = await tmdb(env, '/discover/' + kind, { ...q, ...f }).catch(() => ({ results: [] }));
  return (d.results || []).filter((x) => (x.poster_path || x.backdrop_path) && !isMarvel({ ...x, kind }, env)).map((x) => ({ ...x, kind, svc: sid || null, src: 1 }));
}

// where a title streams: first of our services, or an "elsewhere" label
function whereFrom(us) {
  us = us || {};
  const mine = [];
  for (const t of ['flatrate', 'ads', 'free']) for (const p of us[t] || []) { const s = svcByProvider(p.provider_id); if (s && !mine.includes(s.id)) mine.push(s.id); }
  mine.sort((a, b) => SERVICES.findIndex((s) => s.id === a) - SERVICES.findIndex((s) => s.id === b));
  const other = [], seen = new Set();
  const label = { free: 'Free', ads: 'Free with ads', flatrate: 'Subscription', rent: 'Rent', buy: 'Buy' };
  for (const t of ['free', 'ads', 'flatrate', 'rent', 'buy']) for (const p of us[t] || []) {
    if (svcByProvider(p.provider_id) && t !== 'rent' && t !== 'buy') continue;
    if (seen.has(p.provider_id)) continue; seen.add(p.provider_id);
    other.push({ name: p.provider_name, logo: p.logo_path, type: label[t] });
  }
  return { mine, other };
}
async function mineOnly(env, list) {
  const ws = await Promise.all(list.map((r) => whereIs(env, r.kind, r.id).catch(() => null)));
  return list.map((r, i) => ({ ...r, svc: (ws[i] && ws[i].mine[0]) || null })).filter((r) => r.svc || !!(env.OWNSET && env.OWNSET.has(r.kind + ':' + r.id)));
}
const goneFix = (env, k, w) => {
  const g = env.S && env.S.gone && env.S.gone.get(k);
  if (!g || Date.now() - g.at > 7 * 864e5) return w;
  const sv = xj(g.extra).svc;
  return sv && w.mine.includes(sv) ? { ...w, mine: w.mine.filter((x) => x !== sv) } : w;
};
// Where a title streams comes from TMDB's watch-provider data (JustWatch data, credited in Settings > About).
// These small stand-ins keep the rest of the code simple.
const JWM = new Map(), WMM = new Map();
const jwmLoad = () => Promise.resolve();
const jwNow = () => null;
const jwFix = (w) => w;
const jwSvc = (k, s) => s;
const leaveNote = () => '';
const jwCheck = async () => null;
const jwFresh = async () => null;
const jwRefresh = async () => 0;
const wmCheck = async () => null;
const wmRefresh = async () => 0;
const arrFetch = async () => 0;
async function whereIs(env, kind, id) {
  const k = kind + ':' + id;
  await jwmLoad(env);
  if (PROV.has(k)) return goneFix(env, k, jwFix(PROV.get(k), k));
  const d = await tmdb(env, '/' + kind + '/' + id + '/watch/providers').catch(() => ({ results: {} }));
  const w = whereFrom((d.results || {}).US);
  if (PROV.size > 4000) PROV.clear();
  PROV.set(k, w);
  return goneFix(env, k, jwFix(w, k));
}
const mainRole = (x) => (x.media_type === 'movie' ? (x.order === undefined || x.order <= 8) && (x.vote_count || 0) >= 30 : (x.episode_count || 0) >= 4 && (x.genre_ids || []).length > 0 && !(x.genre_ids || []).some((g) => FLUFF.includes(g)));
const byFame = (a, b) => (b.vote_count || 0) - (a.vote_count || 0);
const shortWhere = (w) => (w.mine.length ? w.mine[0] : w.other.length ? (w.other[0].type === 'Rent' || w.other[0].type === 'Buy' ? w.other[0].type + ' elsewhere' : w.other[0].type + ' on ' + w.other[0].name) : 'Not streaming');

// ---------- rows ----------
const MOVIE_ROWS = [
  ['Popular now', () => ({ 'vote_count.gte': 100 })],
  ['New this month', () => ({ 'primary_release_date.gte': addDays(-60), 'primary_release_date.lte': addDays(0), 'vote_count.gte': 10 })],
  ['Top rated', () => ({ sort_by: 'vote_average.desc', 'vote_count.gte': 2500 })],
  ['Comedy', () => ({ with_genres: 35, 'vote_count.gte': 150 })],
  ['Drama', () => ({ with_genres: 18, 'vote_count.gte': 150 })],
  ['Thrillers', () => ({ with_genres: 53, 'vote_count.gte': 150 })],
  ['Crime', () => ({ with_genres: 80, 'vote_count.gte': 150 })],
  ['Science fiction', () => ({ with_genres: 878, 'vote_count.gte': 150 })],
  ['Action and adventure', () => ({ with_genres: '28|12', 'vote_count.gte': 150 })],
  ['Romance', () => ({ with_genres: 10749, 'vote_count.gte': 150 })],
  ['Documentaries', () => ({ with_genres: 99, 'vote_count.gte': 30 })],
  ['Family', () => ({ with_genres: 10751, 'vote_count.gte': 150 })],
  ['Horror', () => ({ with_genres: 27, 'vote_count.gte': 150 })],
  ['British', () => ({ with_origin_country: 'GB', 'vote_count.gte': 80 })],
  ['The 80s', () => ({ 'primary_release_date.gte': '1980-01-01', 'primary_release_date.lte': '1989-12-31', 'vote_count.gte': 150 })],
  ['The 90s', () => ({ 'primary_release_date.gte': '1990-01-01', 'primary_release_date.lte': '1999-12-31', 'vote_count.gte': 150 })],
  ['Mind-bending sci-fi', () => ({ with_genres: '878,9648', 'vote_count.gte': 150 })],
  ['Space and astronauts', () => ({ with_genres: 878, 'vote_count.gte': 100 }), { kw: ['space'], g: [878] }],
  ['AI and robots', () => ({ 'vote_count.gte': 80 }), { kw: ['artificial intelligence', 'robot'], g: [878] }],
  ['Sci-fi classics', () => ({ with_genres: 878, 'primary_release_date.lte': '1995-12-31', 'vote_count.gte': 200 })],
  ['Hidden gems', () => ({ 'vote_average.gte': 7.2, 'vote_count.gte': 80, 'vote_count.lte': 2500, sort_by: 'vote_average.desc' })],
  ['Under 100 minutes', () => ({ 'with_runtime.lte': 100, 'with_runtime.gte': 60, 'vote_count.gte': 300 })],
  ['Heist movies', () => ({ 'vote_count.gte': 100 }), { kw: ['heist'], g: [80, 53] }],
  ['Suspense', () => ({ with_genres: '53,9648', 'vote_count.gte': 150 })],
  ['Classic dramas and comedies', () => ({ with_genres: '18|35', without_genres: '10751,16,27', 'primary_release_date.lte': '1995-12-31', 'vote_count.gte': 300 }), { g: [18, 35] }],
];
const SHOW_ROWS = [
  ['Popular now', () => ({ 'vote_count.gte': 50 })],
  ['New episodes this week', () => ({ 'air_date.gte': addDays(-7), 'air_date.lte': addDays(0), 'vote_count.gte': 20 })],
  ['Top rated', () => ({ sort_by: 'vote_average.desc', 'vote_count.gte': 800 })],
  ['Drama', () => ({ with_genres: 18, 'vote_count.gte': 80 })],
  ['Comedy', () => ({ with_genres: 35, 'vote_count.gte': 80 })],
  ['Crime', () => ({ with_genres: 80, 'vote_count.gte': 80 })],
  ['Mystery', () => ({ with_genres: 9648, 'vote_count.gte': 80 })],
  ['Sci-fi and fantasy', () => ({ with_genres: 10765, 'vote_count.gte': 80 })],
  ['Action and adventure', () => ({ with_genres: 10759, 'vote_count.gte': 80 })],
  ['Limited series', () => ({ with_type: 2, 'vote_count.gte': 50 })],
  ['Documentaries', () => ({ with_genres: 99, 'vote_count.gte': 15 })],
  ['British', () => ({ with_origin_country: 'GB', 'vote_count.gte': 40 })],
  ['Classics', () => ({ 'first_air_date.lte': '2005-12-31', 'vote_count.gte': 400 })],
  ['Mind-bending sci-fi', () => ({ with_genres: '10765,9648', 'vote_count.gte': 60 })],
  ['True crime documentaries', () => ({ with_genres: '99,80', 'vote_count.gte': 10 })],
  ['British crime', () => ({ with_genres: 80, with_origin_country: 'GB', 'vote_count.gte': 30 })],
  ['Period dramas', () => ({ with_genres: 18, 'vote_count.gte': 30 }), { kw: ['period drama'], g: [18, 36] }],
  ['Hidden gems', () => ({ 'vote_average.gte': 7.8, 'vote_count.gte': 60, 'vote_count.lte': 1500, sort_by: 'vote_average.desc' })],
];
const rowsFor = (kind) => (kind === 'movie' ? MOVIE_ROWS : SHOW_ROWS);

// ---------- markup pieces ----------
const L = (c, p) => c.base + p;
const logoImg = (sid, cls = 'lg') => (sid ? `<img class="${cls}" src="${IMG}w154${svc(sid).logo}" alt="${esc(svc(sid).name)}">` : '');
function tile(c, x, shape, extra = {}) {
  const hid = c.env.S && c.env.S.hide.has(x.kind + ':' + x.id);
  if (hid && !extra.keep) return '';
  const img = shape === 'wide' ? (x.backdrop_path ? IMG + (c.tv ? 'w780' : 'w500') + x.backdrop_path : IMG + 'w342' + x.poster_path) : (x.poster_path ? IMG + 'w342' + x.poster_path : IMG + 'w500' + x.backdrop_path);
  const sub = extra.sub !== undefined ? extra.sub : [yearOf(x), x.imdb ? '★ ' + x.imdb : '', genreOf(x)].filter(Boolean).join(' · ');
  const own = c.env.OWNSET && c.env.OWNSET.has(x.kind + ':' + x.id);
  const pin = pinOf(c.env, x.kind + ':' + x.id);
  const sv = pin || (own ? 'prime' : jwSvc(x.kind + ':' + x.id, x.svc || null));
  return `<a class="tile ${shape}" href="${L(c, '/title/' + x.kind + '/' + x.id)}" data-t="${x.kind}:${x.id}"${sv ? ` data-s="${sv}"` : ''}${x.src ? ' data-d' : ''}${extra.first ? ' data-first' : ''}${c.env.S && c.env.S.our.has(x.kind + ':' + x.id) ? ' data-q' : ''}${extra.progress ? ' data-r' : ''}${extra.kw ? ' data-kw' : ''}${c.env.S && c.env.S.watched && c.env.S.watched.has(x.kind + ':' + x.id) ? ' data-sn' : ''}${hid ? ` data-h="${(c.env.S.hideWhy && c.env.S.hideWhy.get(x.kind + ':' + x.id)) || 'never'}"` : ''}><span class="pic"><img class="im" loading="lazy" src="${img}" alt="">${logoImg(sv)}${own && (!pin || pin === 'prime') ? '<span class="own">Owned</span>' : ''}${hid ? '<span class="own hid">Hidden</span>' : ''}${extra.progress ? `<span class="bar"><i style="width:${extra.progress}%"></i></span>` : ''}${shape === 'poster' && !x.poster_path ? `<span class="pt">${esc(nameOf(x))}</span>` : ''}</span><span class="cap">${esc(nameOf(x))}</span><span class="sub">${esc(sub)}</span></a>`;
}
function row(c, title, items, shape, opts = {}) {
  items = opts.keep ? items : items.filter((x) => !(c.env.S && c.env.S.hide.has(x.kind + ':' + x.id)));
  if (!items.length) return '';
  const more = opts.all ? `<a class="tile ${shape} more" href="${opts.all}"><span class="pic"><span>See all</span></span><span class="cap">&nbsp;</span></a>` : '';
  return `<section class="row"><div class="rh"><h2>${esc(title)}</h2>${opts.all ? `<a class="all" href="${opts.all}">See all</a>` : ''}</div><div class="rl">${items.map((x, i) => tile(c, x, shape, { progress: opts.progress && opts.progress[i], keep: opts.keep, kw: opts.kw })).join('')}${more}</div></section>`;
}
const PROGRESS = [64, 22, 81, 47, 35, 70, 15, 58, 40, 76, 30, 52, 66, 18, 44, 72, 25, 61, 38, 55];
const ICON = {
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
  browse: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="1.8"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="1.8"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.8"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="13" rx="2.5"/><path d="M8 21h8"/><circle cx="7" cy="11.5" r="1.4" fill="currentColor"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1.2" fill="currentColor"/><circle cx="3.5" cy="12" r="1.2" fill="currentColor"/><circle cx="3.5" cy="18" r="1.2" fill="currentColor"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M6 4l14 8-14 8z" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  trailer: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M10 9l5 3-5 3z" fill="currentColor"/></svg>',
  never: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  reset: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 11a8.1 8.1 0 0 0-15.5-2"/><path d="M4 5v4h4"/><path d="M4 13a8.1 8.1 0 0 0 15.5 2"/><path d="M20 19v-4h-4"/></svg>',
  rew: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 6v12L2.5 12zM21.5 6v12L13 12z"/></svg>',
  ff: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13 6v12l8.5-6zM2.5 6v12L11 12z"/></svg>',
  playpause: '<svg viewBox="0 0 30 24" fill="currentColor"><path d="M3 5.1v13.8c0 1 1.1 1.6 1.9 1.1l10.6-6.9c.8-.5.8-1.7 0-2.2L4.9 4c-.8-.5-1.9.1-1.9 1.1z"/><rect x="19.5" y="4.5" width="3" height="15" rx="1.2"/><rect x="25" y="4.5" width="3" height="15" rx="1.2"/></svg>',
  rback: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg>',
  remote: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="7" y="2.5" width="10" height="19" rx="3.5"/><circle cx="12" cy="8" r="2"/><path d="M10.5 13.5h3M10.5 16.5h3"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h12M4 12l4-4M4 12l4 4M20 5v14"/></svg>',
  heartO: '<svg viewBox="-1 -1 26 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"><path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.5 1.2 4.4 2.6.9-1.4 2.3-2.6 4.4-2.6 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5 10-11"/></svg>',
  kb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M14 10h.01M17.5 10h.01M8 14h8"/></svg>',
  voldn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5h3.5L11.5 5.5v13L7 14.5H3.5z" fill="currentColor"/><path d="M15.5 12h5"/></svg>',
  volup: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5h3.5L11.5 5.5v13L7 14.5H3.5z" fill="currentColor"/><path d="M15.5 12h5M18 9.5v5"/></svg>',
  mute: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 9.5h3.5L11.5 5.5v13L7 14.5H3.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  bell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 21h4"/></svg>',
};
const REMOTE = () => `<div class="rmc"><div class="rm-head"><div><h2>Remote</h2><small>Fire TV Stick</small></div><span class="rm-hr"><a class="rm-x rm-pw" href="#" aria-label="TV on or off" data-rk="POWER"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/></svg></a><a class="rm-x rm-kb" href="#" aria-label="Type on the TV" data-kb>${ICON.kb}</a><a class="rm-x rm-fs" href="#" aria-label="Fresh start" data-fresh>${ICON.reset}</a><a class="rm-x" href="#" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></a></span></div><div class="rm-type"><input type="text" inputmode="text" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="80" placeholder="Type to search" aria-label="Type on the TV"><a href="#" data-kbx aria-label="Clear"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></a></div><div class="rm-pad" data-rpad><span>Swipe to move · Tap to select · Hold for options</span></div><div class="rm-grid"><a class="rm-b" href="#" aria-label="Back one step" data-rk="BACK">${ICON.rback}</a><a class="rm-b" href="#" aria-label="Home" data-rk="HOME">${ICON.home}</a><a class="rm-b big" href="#" aria-label="Play / Pause" data-rk="PLAYPAUSE">${ICON.playpause}</a><div class="rm-volk"><a href="#" aria-label="Volume up" data-rk="VOLUP"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg></a><a href="#" aria-label="Volume down" data-rk="VOLDOWN"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14"/></svg></a></div><a class="rm-b" href="#" aria-label="Mute" data-rk="MUTE">${ICON.mute}</a><a class="rm-b prev" href="#" data-rk="PREV">${ICON.prev}<span><b>Previous</b></span></a></div></div>`;
const SOON = { kb: 'Typing on the TV is coming next', prev: 'Previous comes together with real Keep watching', reset: 'Fresh start comes with the Fire Stick app (step 3): one press stops every app and empties its cache', play: 'Play on TV starts working with the Fire Stick app (step 3)', list: 'Our list starts working in step 2', never: 'Never suggest starts working in step 2' };

function shell(c, title, main, opts = {}) {
  const tvNav = [['home', 'Home', ''], ['movies', 'Movies', '/movies'], ['shows', 'Shows', '/shows'], ['news', 'News', '/news'], ['list', 'Queue', '/list']];
  const mTabs = [['home', 'Home', '', ICON.home], ['browse', 'Browse', '/movies', ICON.browse], ['list', 'Queue', '/list', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="14" rx="2.5"/><path d="M7 3.5h10"/><path d="M10.5 11.2v5.6l4.5-2.8z" fill="currentColor"/></svg>'], ['news', 'News', '/news', ICON.news], ['search', 'Search', '/search', ICON.search]];
  const top = c.tv ? `<header class="topnav"><span class="brand">${LOGO}Our Screen</span><nav>${tvNav.map(([k, l, p]) => `<a href="${L(c, p) || '/tv'}" class="${opts.tab === k ? 'on' : ''}">${l}</a>`).join('')}<a href="#" class="ic" data-fresh aria-label="Fresh start">${ICON.reset}</a><a href="${L(c, '/search')}" class="ic${opts.tab === 'search' ? ' on' : ''}" aria-label="Search">${ICON.search}</a><a href="${L(c, '/settings')}" class="ic${opts.tab === 'settings' ? ' on' : ''}" aria-label="Settings">${ICON.gear}</a></nav><span class="clock" id="clk">${clock()}</span></header>` : '';
  const tabs = c.tv ? '' : `<nav class="tabs">${mTabs.map(([k, l, p, ic]) => `<a href="${L(c, p) || '/m'}" class="${opts.tab === k ? 'on' : ''}">${ic}<span>${l}</span></a>`).join('')}</nav>`;
  const sb = c.shot ? `<div class="sb"><span>${clock().replace(/\s?[AP]M/, '')}</span><span class="r"><svg width="18" height="12" viewBox="0 0 18 12"><rect x="0" y="8" width="3" height="4" rx="1" fill="#fff"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="#fff"/><rect x="10" y="3" width="3" height="9" rx="1" fill="#fff"/><rect x="15" y="0" width="3" height="12" rx="1" fill="#fff"/></svg><svg width="27" height="13" viewBox="0 0 27 13"><rect x=".5" y=".5" width="23" height="12" rx="3.5" fill="none" stroke="#fff" opacity=".4"/><rect x="2" y="2" width="20" height="9" rx="2" fill="#fff"/></svg></span></div>` : '';
  const logos = JSON.stringify(Object.fromEntries(SERVICES.map((s) => [s.id, IMG + 'w154' + s.logo])));
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="${c.tv ? 'width=1920' : 'width=device-width,initial-scale=1,viewport-fit=cover'}"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#0e0f13"><meta name="apple-mobile-web-app-title" content="Our Screen"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" href="/apple-touch-icon.png"><title>${esc(title)} · Our Screen</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>${c.tv ? CSS.tv : CSS.m}</style></head><body class="${c.tv ? 'tv' : 'm'}${c.shot ? ' shot' : ''}">${c.env && c.env.__alert && !c.shot ? '<script>location.replace(' + JSON.stringify(c.base + '/alert?id=' + c.env.__alert.id) + ')</script>' : ''}${sb}${top}<main class="${opts.pad ? 'pad' : ''}">${!c.tv && opts.back ? `<a class="backb" href="#" onclick="history.length>1?history.back():location.href='/m';return false">${ICON.back}Back</a>` : ''}${main}</main>${tabs}${c.tv ? '' : `<a class="rmt" href="#" data-remote aria-label="Remote">${ICON.remote}</a><template id="rmtpl">${REMOTE()}</template>`}<div class="sheet" id="sheet"><div class="sheet-in" id="sheetin"></div></div><div class="toast" id="toast"></div>
<script>setInterval(function(){fetch('/api/alert/now',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){if(j&&j.a)location.href='${c.base}/alert?id='+encodeURIComponent(j.a.id);}).catch(function(){});},60000);</script>
<script>
(function(){
var TV=${c.tv ? 1 : 0};var BASE='${c.base}';var LOGO=${logos};
if(TV){var W=window.innerWidth;if(W&&W<1900)document.documentElement.style.zoom=W/1920;}
var t=document.getElementById('toast'),tt;function toast(m){t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2600);}
var sh=document.getElementById('sheet'),si=document.getElementById('sheetin'),back=null;
function closeSheet(){if(!sh.classList.contains('open'))return false;if(window.__menuBack){var mb=window.__menuBack;window.__menuBack=null;mb();return true;}if(TV&&window.__pkStack&&window.__pkStack.length&&si.querySelector('.pk'))return pkBack();window.__pkStack=[];if(si.querySelector('.rmc')){try{localStorage.removeItem('os_rm');}catch(e){}}sh.classList.remove('open');document.body.classList.remove('lock');si.innerHTML='';untint();if(TV&&back)set(back);return true;}
window.__close=closeSheet;
function pkBack(){var pv=window.__pkStack.pop();OT++;si.innerHTML=pv.h;si.scrollTop=pv.top;tintFrom=pv.tf;try{tintSheet();}catch(q){}var b0=si.querySelector('[data-pkback]');if(b0&&!window.__pkStack.length)b0.remove();addPkBack();var pts=si.querySelectorAll('a.tile[data-t]'),pt=null,pi;for(pi=0;pi<pts.length;pi++)if(pts[pi].getAttribute('data-t')===pv.k){pt=pts[pi];break;}if(TV&&window.__set)window.__set(pt||si.querySelector('[data-first]')||si.querySelector('a'));return true;}
function addPkBack(){if(TV||!window.__pkStack||!window.__pkStack.length)return;var pk=si.querySelector('.pk');if(!pk||pk.querySelector('[data-pkback]'))return;var bb=document.createElement('a');bb.className='pk-back';bb.href='#';bb.setAttribute('data-pkback','1');bb.setAttribute('aria-label','Back');bb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>Back';pk.insertBefore(bb,pk.firstChild);}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-pkback]');if(!b)return;e.preventDefault();e.stopPropagation();if(window.__pkStack&&window.__pkStack.length)pkBack();},true);
function ytOpen(a){var id=a.getAttribute('data-yt'),on=a.getAttribute('data-yto')==='1';if(!sh.classList.contains('open'))back=window.__cur&&window.__cur();window.__pkStack=[];si.__yt=a;
si.innerHTML='<div class="cf yt-pk"><img class="yt-im" src="https://i.ytimg.com/vi/'+id+'/hqdefault.jpg" alt=""><h2>'+esc2(a.getAttribute('data-ytt'))+'</h2><p>'+esc2([a.getAttribute('data-ytc'),a.getAttribute('data-ytl')].filter(Boolean).join(' · '))+'</p><div class="cf-m"><a class="btn play" href="#" data-first data-play="yv:'+id+':youtube">Play</a><a class="btn" href="#" data-ytsave="'+id+'">'+(on?'Remove from My YouTube list':'Add to My YouTube list')+'</a><a class="btn" href="#" data-close>Close</a></div></div>';
sh.classList.add('open');document.body.classList.add('lock');if(TV&&window.__set)window.__set(si.querySelector('[data-first]'));}
document.addEventListener('click',function(e){if(!e.target.closest)return;var a=e.target.closest('a[data-yt]');if(a){e.preventDefault();e.stopPropagation();ytOpen(a);return;}var b=e.target.closest('[data-ytsave]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.__busy)return;b.__busy=1;var t=si.__yt,vid=b.getAttribute('data-ytsave'),on=!(t&&t.getAttribute('data-yto')==='1');
fetch(BASE+'/api/ytlist',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({vid:vid,on:on,t:t?t.getAttribute('data-ytt'):'',ch:t?t.getAttribute('data-ytc'):'',len:t?t.getAttribute('data-ytl'):''})}).then(function(r){return r.json();}).then(function(r){b.__busy=0;if(!r||!r.ok){toast('Could not save that. Try again');return;}[].forEach.call(document.querySelectorAll('a[data-yt="'+vid+'"]'),function(x){x.setAttribute('data-yto',on?'1':'0');});b.textContent=on?'Remove from My YouTube list':'Add to My YouTube list';toast(on?'Added to My YouTube list':'Removed from My YouTube list');}).catch(function(){b.__busy=0;toast('Could not save that. Try again');});},true);
(function(){var g=document.querySelector('.grid[data-qarr]'),bt=document.querySelector('[data-qarr-btn]');if(TV||!g||!bt)return;
var drag=null,ghost=null,ox=0,oy=0;
function stop(){if(!drag)return;drag.classList.remove('qdrag');if(ghost){ghost.remove();ghost=null;}drag=null;}
bt.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();if(!document.body.classList.contains('arr')){document.body.classList.add('arr');bt.textContent='Done';toast('Drag the posters into the order you want, then tap Done');return;}
document.body.classList.remove('arr');bt.textContent='Rearrange';var keys=[].map.call(g.querySelectorAll('a.tile[data-t]'),function(x){return x.getAttribute('data-t');});
fetch(BASE+'/api/qorder',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({keys:keys})}).then(function(r){return r.json();}).then(function(r){toast(r&&r.ok?'Queue order saved':'Could not save the order. Try again');}).catch(function(){toast('Could not save the order. Try again');});});
document.addEventListener('click',function(e){if(document.body.classList.contains('arr')&&e.target.closest&&e.target.closest('.grid[data-qarr] a.tile')){e.preventDefault();e.stopPropagation();}},true);
g.addEventListener('touchstart',function(e){if(!document.body.classList.contains('arr')||e.touches.length>1)return;var a=e.target.closest('a.tile[data-t]');if(!a)return;drag=a;var rc=a.getBoundingClientRect(),t=e.touches[0];ox=t.clientX-rc.left;oy=t.clientY-rc.top;ghost=a.cloneNode(true);ghost.classList.add('qghost');ghost.style.width=rc.width+'px';ghost.style.left=rc.left+'px';ghost.style.top=rc.top+'px';document.body.appendChild(ghost);a.classList.add('qdrag');},{passive:true});
document.addEventListener('touchmove',function(e){if(!drag)return;e.preventDefault();var t=e.touches[0];ghost.style.left=(t.clientX-ox)+'px';ghost.style.top=(t.clientY-oy)+'px';ghost.style.display='none';var el=document.elementFromPoint(t.clientX,t.clientY);ghost.style.display='';var o=el&&el.closest&&el.closest('.grid[data-qarr] a.tile[data-t]');
if(o&&o!==drag){var kids=[].slice.call(g.children),di=kids.indexOf(drag),oi=kids.indexOf(o);g.insertBefore(drag,oi>di?o.nextSibling:o);}
var hh=window.innerHeight;if(t.clientY<110)window.scrollBy(0,-14);else if(t.clientY>hh-140)window.scrollBy(0,14);},{passive:false});
document.addEventListener('touchend',stop,{passive:true});document.addEventListener('touchcancel',stop,{passive:true});
})();
var PF={};function pre(a){var k0=a.getAttribute('data-t'),rz=a.hasAttribute('data-r'),k=k0+(rz?'|r':'');if(!PF[k]){var t=k0.split(':');PF[k]=fetch('${c.base}/peek/'+t[0]+'/'+t[1]+(rz?'?r=1':'')).then(function(r){if(!r.ok)throw 0;return r.text()});PF[k].catch(function(){delete PF[k]});}return PF[k];}
window.__pre=pre;
function esc2(s){return String(s||'').replace(/[&<>"]/g,function(ch){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]})}
function vivid(r,g,b){r/=255;g/=255;b/=255;var mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,c=mx-mn,h=0,s=c===0?0:c/(1-Math.abs(2*l-1)||1);if(c!==0){if(mx===r)h=((g-b)/c+6)%6;else if(mx===g)h=(b-r)/c+2;else h=(r-g)/c+4;}s=Math.max(0.62,Math.min(0.9,s));l=Math.max(0.3,Math.min(0.44,l));var C=(1-Math.abs(2*l-1))*s,X=C*(1-Math.abs(h%2-1)),m=l-C/2,q=h<1?[C,X,0]:h<2?[X,C,0]:h<3?[0,C,X]:h<4?[0,X,C]:h<5?[X,0,C]:[C,0,X];var o=[(q[0]+m)*255,(q[1]+m)*255,(q[2]+m)*255],br=(0.299*o[0]+0.587*o[1]+0.114*o[2])/255;if(br>0.5){o[0]*=0.5/br;o[1]*=0.5/br;o[2]*=0.5/br;}return [Math.round(o[0]),Math.round(o[1]),Math.round(o[2])];}
function untint(){si.style.removeProperty('--pkc');si.style.removeProperty('--pke');si.style.removeProperty('--pkh');si.classList.remove('tn','lt','lp');}
var tintFrom='';
function pix(u,cb){try{var p=new Image(),tried=0;p.crossOrigin='anonymous';p.onload=function(){try{var c=document.createElement('canvas');c.width=40;c.height=40;var x=c.getContext('2d');x.drawImage(p,0,0,40,40);cb(x.getImageData(0,0,40,40).data,p.naturalWidth||16,p.naturalHeight||9);}catch(e){cb(null,16,9);}};p.onerror=function(){if(tried){cb(null,16,9);return;}tried=1;p.src=u+(u.indexOf('?')<0?'?c=1':'&c=1');};var i0=u.indexOf('/t/p/'),j0=i0<0?-1:u.indexOf('/',i0+5);p.src=j0>0?u.slice(0,i0+5)+'w300'+u.slice(j0):u+'?c=1';}catch(e){cb(null,16,9);}}
function tintSheet(){try{var im=si.querySelector('.pk-bg'),pk=si.querySelector('.pk');if(!im||!im.src)return;var src=tintFrom||(pk&&pk.getAttribute('data-po'))||im.src;
pix(src,function(d){try{if(!d||!im.isConnected)return;
var all={},col={},n=0,nc=0,i,k,key,o2;for(i=0;i<d.length;i+=4){var R=d[i],G=d[i+1],L=d[i+2];n++;key=(R>>4)*256+(G>>4)*16+(L>>4);o2=all[key]||(all[key]={c:0,r:0,g:0,b:0});o2.c++;o2.r+=R;o2.g+=G;o2.b+=L;var mx=Math.max(R,G,L),mn=Math.min(R,G,L);if(mx-mn>=45&&mx>=70){nc++;o2=col[key]||(col[key]={c:0,r:0,g:0,b:0});o2.c++;o2.r+=R;o2.g+=G;o2.b+=L;}}
var top=function(m){var bst=null;for(var kk in m)if(!bst||m[kk].c>bst.c)bst=m[kk];return bst;},bc=top(col),ba=top(all),best=bc&&nc>=n*0.12&&bc.c>=n*0.02?bc:ba;if(!best)return;
var v=[Math.round(best.r/best.c),Math.round(best.g/best.c),Math.round(best.b/best.c)],light=(0.299*v[0]+0.587*v[1]+0.114*v[2])/255>0.55;
pix(im.src,function(d2,nw,nh){try{if(!im.isConnected)return;var tt=si.querySelector('.pk-tt'),tp=si.querySelector('.pk-top'),er=v[0]*0.5,eg=v[1]*0.5,eb=v[2]*0.5;
if(d2){var bw=tp?tp.offsetWidth:16,bh=tp?tp.offsetHeight:9,sc=Math.max(bw/nw,bh/nh),fb=Math.min(1,((nh*sc-bh)/2+bh)/(nh*sc)),y0=Math.max(0,Math.min(37,Math.round(fb*40)-3)),en=0,yy,xx,o;er=0;eg=0;eb=0;for(yy=y0;yy<y0+3;yy++)for(xx=0;xx<40;xx++){o=(yy*40+xx)*4;er+=d2[o];eg+=d2[o+1];eb+=d2[o+2];en++;}er/=en;eg/=en;eb/=en;var ebr=(0.299*er+0.587*eg+0.114*eb)/255;if(light){er=er*0.45+v[0]*0.55;eg=eg*0.45+v[1]*0.55;eb=eb*0.45+v[2]*0.55;}else if(ebr>0.32){er*=0.32/ebr;eg*=0.32/ebr;eb*=0.32/ebr;}}
var lp=false;if(d2&&tt&&tp){var bw2=tp.offsetWidth||16,bh2=tp.offsetHeight||9,sc2=Math.max(bw2/nw,bh2/nh),vh=bh2/(nh*sc2),vt=(1-vh)/2,vw=bw2/(nw*sc2),vl=(1-vw)/2,ya=Math.max(0,Math.floor((vt+vh*Math.min(1,tt.offsetTop/bh2))*40)),yb=Math.min(40,Math.ceil((vt+vh)*40)),xa=Math.max(0,Math.floor(vl*40)),xb=Math.min(40,Math.ceil((vl+vw*0.62)*40)),ts=0,tq=0,ty,tx,to;for(ty=ya;ty<yb;ty++)for(tx=xa;tx<xb;tx++){to=(ty*40+tx)*4;ts+=0.299*d2[to]+0.587*d2[to+1]+0.114*d2[to+2];tq++;}lp=tq>0&&ts/tq/255>0.6;}
si.style.setProperty('--pkc',v[0]+','+v[1]+','+v[2]);si.style.setProperty('--pke',Math.round(er)+','+Math.round(eg)+','+Math.round(eb));si.classList.add('tn');si.classList.toggle('lt',light);si.classList.toggle('lp',lp);
if(tt&&tp){var me=tt.querySelector('.meta');si.style.setProperty('--pkh',Math.max(24,tp.offsetHeight-tt.offsetTop-(me?me.offsetTop:Math.round(tt.offsetHeight*0.6)))+'px');}}catch(e){}});}catch(e){}});}catch(e){}}
try{new MutationObserver(function(){if(!si.querySelector('.pk-bg'))untint();}).observe(si,{childList:true});}catch(e){}
var OT=0;function openTile(a){var my=++OT;if(sh.classList.contains('open')&&si.querySelector('.pk')&&si.contains(a)){(window.__pkStack=window.__pkStack||[]).push({h:si.innerHTML,top:si.scrollTop,k:a.getAttribute('data-t'),tf:tintFrom});}else if(!sh.classList.contains('open')){window.__pkStack=[];}if(!sh.classList.contains('open'))back=window.__cur&&window.__cur();var tim=a.querySelector&&a.querySelector('.im');tintFrom=(tim&&tim.src)||'';var im=a.querySelector('.im'),cap=a.querySelector('.cap'),sub=a.querySelector('.sub');
 si.innerHTML='<div class="pk"><div class="pk-top"><img class="pk-bg" src="'+(im?im.src:'')+'" alt=""><div class="pk-sh"></div><div class="pk-tt"><h2>'+esc2(cap&&cap.textContent)+'</h2><div class="meta">'+esc2(sub&&sub.textContent)+'</div></div></div><div class="pk-body"><div class="pk-wait"></div></div></div>';si.scrollTop=0;
 sh.classList.add('open');document.body.classList.add('lock');
 pre(a).then(function(h){if(!sh.classList.contains('open')||my!==OT)return;si.innerHTML=h;si.scrollTop=0;tintSheet();fillWhere(si);addPkBack();if(TV&&window.__set)window.__set(si.querySelector('[data-first]')||si.querySelector('.pk-body a')||si.querySelector('a'));}).catch(function(){closeSheet();toast('Could not load the details, try again');});}
document.addEventListener('touchstart',function(e){var tl=e.target.closest('a.tile[data-t]');if(tl)pre(tl);},{passive:true});
document.addEventListener('mouseover',function(e){var tl=e.target.closest('a.tile[data-t]');if(tl)pre(tl);});
function openRemote(){var tp=document.getElementById('rmtpl');if(!tp)return;si.innerHTML=tp.innerHTML;sh.classList.add('open');document.body.classList.add('lock');try{localStorage.setItem('os_rm','1');}catch(e){}}
if(/[?&]remote=1/.test(location.search))openRemote();else{try{if(!TV&&localStorage.getItem('os_rm')==='1')openRemote();}catch(e){}}
document.addEventListener('click',function(e){if(e.target.closest('[data-remote]')){e.preventDefault();openRemote();return;}var a=e.target.closest('[data-soon]');if(a){e.preventDefault();toast(a.getAttribute('data-soon'));return;}
 if(e.target.closest('[data-close]')||e.target===sh){e.preventDefault();closeSheet();return;}
 var tl=e.target.closest('a.tile[data-t]');if(tl){e.preventDefault();openTile(tl);}});
function fillWhere(root){var need=[].slice.call((root||document).querySelectorAll('[data-t]:not([data-s]):not([data-w]):not([data-h])'));need.forEach(function(e){e.setAttribute('data-w','1');});
for(var i=0;i<need.length;i+=40)(function(part){fetch('/api/where?t='+part.map(function(e){return e.getAttribute('data-t')}).join(',')).then(function(r){return r.json()}).then(function(m){part.forEach(function(e){var v=m[e.getAttribute('data-t')];var p=e.querySelector('.pic');if(!v||!p)return;if(LOGO[v])p.insertAdjacentHTML('beforeend','<img class="lg" src="'+LOGO[v]+'" alt="">');else if(!e.hasAttribute('data-d'))p.insertAdjacentHTML('beforeend','<i class="else">'+v.replace(/[<>&]/g,'')+'</i>');});}).catch(function(){});})(need.slice(i,i+40));}
fillWhere();window.__fillWhere=fillWhere;
document.addEventListener('keydown',function(ev){if(!TV&&ev.key==='Escape')closeSheet();});
var op=(location.search.match(/[?&]open=((movie|tv)(:|%3A)[0-9]+)/)||[])[1];if(op){var fk=document.createElement('a');fk.className='tile';fk.setAttribute('data-t',op.replace('%3A',':'));fk.innerHTML='<span class="cap"></span>';setTimeout(function(){openTile(fk)},TV?50:0);}
${CLIENT2}
if(!TV)return;
var cur=null,SEL='a[href],button,input:not([readonly])';
function vis(e){var r=e.getBoundingClientRect();return r.width>0&&r.height>0;}
function all(){var sc=sh.classList.contains('open')?si:document;return [].slice.call(sc.querySelectorAll(SEL)).filter(vis).filter(function(e){return sc!==document||!e.closest('.sheet');});}
var pft;function set(e){if(!e)return;if(cur)cur.classList.remove('f');cur=e;e.classList.add('f');clearTimeout(pft);if(e.matches('a.tile[data-t]'))pft=setTimeout(function(){pre(e)},250);if(e.tagName!=='INPUT')e.focus({preventScroll:true});
 if(e.closest('.sheet')){clearTimeout(window.__sf);if(e.closest('.pk-body>.btns')){si.scrollTo({top:0,behavior:'smooth'});window.__sf=setTimeout(function(){if(cur===e&&si.scrollTop>0)si.scrollTop=0;},520);return;}var rl2=e.closest('.rl');if(rl2){var ol=e.offsetLeft-rl2.offsetLeft,x2=ol-80;rl2.scrollTo({left:Math.max(0,x2),behavior:'smooth'});}var rr=e.getBoundingClientRect(),sr=si.getBoundingClientRect();if(rr.bottom>sr.bottom-30||rr.top<sr.top+30)e.scrollIntoView({block:'center',inline:'nearest',behavior:'smooth'});window.__sf=setTimeout(function(){if(cur!==e)return;var a=e.getBoundingClientRect(),b2=si.getBoundingClientRect();if(a.bottom>b2.bottom-4||a.top<b2.top+4||a.right>b2.right-4||a.left<b2.left+4)e.scrollIntoView({block:'center',inline:'nearest'});},520);return;}
 if(e.closest('.topnav')||e.closest('.kb')){window.scrollTo({top:0,behavior:'smooth'});return;}
 var rl=e.closest('.rl');if(rl){rl.scrollTo({left:Math.max(0,e.offsetLeft-80),behavior:'smooth'});}
 var r=e.getBoundingClientRect(),z=parseFloat(document.documentElement.style.zoom||1),H=window.innerHeight/z;
 if(e.closest('.hero'))window.scrollTo({top:0,behavior:'smooth'});else{var sec=rl&&e.closest('main section.row');if(sec){var st=sec.getBoundingClientRect().top;if(Math.abs(st-96)>3)window.scrollBy({top:st-96,behavior:'smooth'});}else if(r.top<140||r.bottom>H-40)window.scrollBy({top:r.top-(H*0.42),behavior:'smooth'});}}
function kbLines(out){var L=[];[].slice.call(out.querySelectorAll(SEL)).filter(vis).forEach(function(e){var r=e.getBoundingClientRect(),l=L[L.length-1];if(l&&Math.abs(l.top-r.top)<24)l.it.push(e);else L.push({top:r.top,bottom:r.bottom,it:[e]});});return L;}
function kbGo(d){var w=document.querySelector('main .kbw');if(!w||sh.classList.contains('open'))return false;var kb=w.querySelector('.kb'),out=w.querySelector('.kb-out');if(!kb||!out)return false;
 var inKb=kb.contains(cur),inOut=out.contains(cur);
 if(!inKb&&!inOut){if(d==='d'){set(kb.querySelector('.key'));return true;}return false;}
 var a=cur.getBoundingClientRect(),ay=a.top+a.height/2,L=kbLines(out),i,best=null,bd=1e9;
 if(inKb){var keys=[].slice.call(kb.querySelectorAll('.key')),n=keys.indexOf(cur);
  if(d==='d'&&n>=36)return true;
  if(d==='r'&&(n<36?n%6===5:n===keys.length-1)){for(i=0;i<L.length;i++){var dd=ay<L[i].top?L[i].top-ay:ay>L[i].bottom?ay-L[i].bottom:0;if(dd<bd){bd=dd;best=L[i].it[0];}}if(best)set(best);return true;}
  return false;}
 var li=-1;for(i=0;i<L.length;i++)if(L[i].it.indexOf(cur)>=0)li=i;if(li<0)return false;
 if(d==='d'){if(L[li+1])set(L[li+1].it[0]);return true;}
 if(d==='u'){if(li>0)set(L[li-1].it[0]);else{var tab=document.querySelector('.topnav nav a.on')||document.querySelector('.topnav nav a');if(tab)set(tab);}return true;}
 if(d==='l'&&L[li].it[0]===cur){[].forEach.call(kb.querySelectorAll('.key'),function(k,x){if(x<36?x%6!==5:x!==38)return;var r=k.getBoundingClientRect(),dy=Math.abs(r.top+r.height/2-ay);if(dy<bd){bd=dy;best=k;}});if(best)set(best);return true;}
 return false;}
function go(d){if(!cur)return set(all()[0]);if(kbGo(d))return;
 if(d==='d'&&cur.closest('.topnav')){var df=document.querySelector('main [data-first]');if(df&&vis(df)){set(df);return;}}var a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2,best=null,bs=1e9;
 var rlc=cur.closest('.rl');function offLine(e,b){return rlc?e.closest('.rl')!==rlc:(b.bottom<a.top+10||b.top>a.bottom-10);}
 all().forEach(function(e){if(e===cur)return;var b=e.getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2,p,s;
  if(d==='r'){if(b.left<a.right-10||offLine(e,b))return;p=b.left-a.right;s=Math.abs(by-ay);}
  else if(d==='l'){if(b.right>a.left+10||offLine(e,b))return;p=a.left-b.right;s=Math.abs(by-ay);}
  // Up and Down go to the NEAREST row, also when that row is short and its posters sit far to the left (a two-poster row was being jumped over).
  else if(d==='d'){if(b.top<a.bottom-10)return;p=b.top-a.bottom;s=Math.abs(bx-ax);if(e.closest('.rl')&&!cur.closest('.rl'))s=Math.abs(b.left-a.left);if(e.closest('.rl')&&e.closest('.rl')!==rlc)s=0;}
  else{if(b.bottom>a.top+10)return;p=a.top-b.bottom;s=Math.abs(bx-ax);if(e.closest('.rl')&&e.closest('.rl')!==rlc)s=0;}
  var sc=(d==='l'||d==='r')?p+s*4:p*1.5+s;if(sc<bs){bs=sc;best=e;}});
 if(best&&best.closest('.topnav')&&!(cur&&cur.closest('.topnav'))){var onTab=document.querySelector('.topnav nav a.on');if(onTab)best=onTab;}
 if(best&&(d==='d'||d==='u')){var brl=best.closest('.rl');if(brl&&brl!==rlc){var fs=[].slice.call(brl.querySelectorAll(SEL)).filter(vis);if(fs.length)best=fs[0];}}
 if(best){set(best);navHover(best);subHover(best);}}
var NP={},NW=0,NWT=Date.now();
function npGet(h){var p=fetch(h,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(x){var d=new DOMParser().parseFromString(x,'text/html'),nm=d.querySelector('main');if(!nm)throw 0;var ix=x.indexOf('https://image.tmdb.org/t/p/original/');if(ix>=0){var j=ix,stop='") <>&'+String.fromCharCode(39);while(j<x.length&&stop.indexOf(x.charAt(j))<0)j++;try{new Image().src=x.slice(ix,j);}catch(q){}}
 return {m:nm.innerHTML,c:nm.className,t:d.title,on:[].map.call(d.querySelectorAll('.topnav nav a'),function(a){return a.classList.contains('on');})};});NP[h]={at:Date.now(),p:p};p.catch(function(){if(NP[h]&&NP[h].p===p)delete NP[h];});return p;}
function npWarm(ms){clearTimeout(NW);NW=setTimeout(function(){if(document.hidden)return;NWT=Date.now();var n=0;[].forEach.call(document.querySelectorAll('.topnav nav a[href]'+(location.pathname.slice(-5)==='/list'?',main .chips a.chip[href]':'')),function(a){var h=a.getAttribute('href');if(!h||h==='#'||a.classList.contains('on'))return;if(NP[h]&&Date.now()-NP[h].at<240000)return;setTimeout(function(){if(!NP[h]||Date.now()-NP[h].at>=240000)npGet(h);},n*250);n++;});},ms);}
function npShow(h,o){var om=document.querySelector('main');if(!om||!o)throw 0;om.className=o.c;om.innerHTML=o.m;var oa=document.querySelectorAll('.topnav nav a');if(oa.length===o.on.length)for(var i=0;i<oa.length;i++)oa[i].classList.toggle('on',o.on[i]);
 if(o.t)document.title=o.t;try{history.replaceState(null,'',h);}catch(q){}window.scrollTo(0,0);fillWhere(om);
 [].forEach.call(om.querySelectorAll('.chips'),function(ch){var on=ch.querySelector('.chip.on');if(!on||ch.scrollWidth<=ch.clientWidth)return;var r=on.getBoundingClientRect(),cr=ch.getBoundingClientRect();ch.scrollLeft+=(r.left-cr.left)-(cr.width-r.width)/2;});
 delete NP[h];npWarm(900);}
function npFull(h){try{sessionStorage.setItem('os_nav','1');}catch(x){}location.replace(h);}
var oF=window.fetch;window.fetch=function(u,o){var p=oF.apply(window,arguments);if(o&&o.method&&o.method!=='GET')p.then(function(){NP={};npWarm(1500);},function(){});return p;};
document.addEventListener('keydown',function(){if(Date.now()-NWT>240000){NWT=Date.now();npWarm(200);}});
var NH=0;function navHover(e){clearTimeout(NH);if(!e||!e.matches('.topnav nav a[href]')||e.classList.contains('on'))return;var h=e.getAttribute('href');if(!h||h==='#')return;
 if(!NP[h]||Date.now()-NP[h].at>360000)npGet(h);
 NH=setTimeout(function(){if(cur!==e)return;var c=NP[h];if(!c){npFull(h);return;}var done=0,tm=setTimeout(function(){if(done)return;done=1;if(cur===e)npFull(h);},4000);
  c.p.then(function(o){if(done)return;done=1;clearTimeout(tm);if(cur!==e)return;try{npShow(h,o);}catch(q){npFull(h);}},function(){if(done)return;done=1;clearTimeout(tm);if(cur===e)npFull(h);});},200);}
function subHover(e){if(!e||!e.matches('main .chips a.chip[href]')||e.classList.contains('on')||location.pathname.slice(-5)!=='/list')return;var h=e.getAttribute('href');if(!h||h==='#')return;
 if(!NP[h]||Date.now()-NP[h].at>360000)npGet(h);
 clearTimeout(NH);NH=setTimeout(function(){if(cur!==e)return;var c=NP[h];if(!c)return;c.p.then(function(o){if(cur!==e)return;try{npShow(h,o);var cs=document.querySelectorAll('main .chips a.chip'),i;for(i=0;i<cs.length;i++)if(cs[i].getAttribute('href')===h){set(cs[i]);break;}}catch(q){}},function(){});},200);}
document.addEventListener('click',function(e){var o=e.target.closest&&e.target.closest('[data-svcs]');if(!o)return;e.preventDefault();var tp=document.getElementById('svcs');if(!tp)return;back=cur;si.innerHTML=tp.innerHTML;sh.classList.add('open');document.body.classList.add('lock');set(si.querySelector('.chip.on')||si.querySelector('a'));});
var ET=0,ELP=0;document.addEventListener('keyup',function(ev){if(ev.key==='Enter'&&(ET||ELP)){if(ET){clearTimeout(ET);ET=0;if(cur)cur.click();}ELP=0;}});
document.addEventListener('keydown',function(ev){var k=ev.key;if(k==='Enter'&&ELP){ev.preventDefault();return;}if(k==='Enter'&&cur&&cur.matches('a.tile[data-t]')){ev.preventDefault();if(!ev.repeat&&!ET&&!ELP){var tg=cur;ET=setTimeout(function(){ET=0;ELP=1;window.__askHide(tg);},1000);}return;}
 if(k==='Enter'&&ev.repeat){ev.preventDefault();return;}
 if(cur&&cur.tagName==='INPUT'&&(k==='ArrowLeft'||k==='ArrowRight'||k.length===1||k==='Backspace'))return;
 if(k==='ArrowRight')go('r');else if(k==='ArrowLeft')go('l');else if(k==='ArrowDown')go('d');else if(k==='ArrowUp')go('u');
 else if(k==='Enter'){if(cur){if(cur.tagName==='INPUT'){cur.form&&cur.form.submit();}else cur.click();}}
 else if(k==='Escape'||k==='Backspace'||k==='BrowserBack'){if(ev.repeat){ev.preventDefault();return;}if(!closeSheet())history.back();}else return;ev.preventDefault();});
var KQ=0,KN=0;
function kbRun(v){var u=BASE+'/search'+(v?'?q='+encodeURIComponent(v):''),n=++KN;fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text();}).then(function(x){if(n!==KN)return;var a=new DOMParser().parseFromString(x,'text/html').querySelector('.kb-out'),b=document.querySelector('.kb-out');if(!a||!b)return;b.innerHTML=a.innerHTML;fillWhere(b);try{history.replaceState(null,'',u);}catch(q){}},function(){});}
document.addEventListener('click',function(e){var k=e.target.closest&&e.target.closest('[data-key]');if(!k)return;e.preventDefault();var i=document.querySelector('.sbox input');if(!i)return;var c=k.getAttribute('data-key'),v=i.value;if(c==='del')v=v.slice(0,-1);else if(c==='clear')v='';else if(c==='space'){if(v&&v.slice(-1)!==' ')v+=' ';}else if(v.length<80)v+=c;i.value=v;clearTimeout(KQ);KQ=setTimeout(function(){kbRun(i.value.trim());},450);});
window.__set=set;window.__cur=function(){return cur;};
document.addEventListener('click',function(e){var n=e.target.closest&&e.target.closest('.topnav nav a[href]');if(n&&n.getAttribute('href')!=='#'){try{sessionStorage.setItem('os_nav','1');}catch(x){}}},true);
var nv=null;try{if(sessionStorage.getItem('os_nav')){sessionStorage.removeItem('os_nav');nv=document.querySelector('.topnav nav a.on');}}catch(x){}
var homeTab=(location.pathname==='/tv'||location.pathname==='/tv/')?document.querySelector('.topnav nav a.on'):null;
set(nv||homeTab||document.querySelector('[data-first]')||document.querySelector('.kb-out .sr a[href]')||document.querySelector('main a[href],main button,main input:not([readonly])')||all()[0]);npWarm(1500);
setInterval(function(){var c=document.getElementById('clk');if(c)c.textContent=new Date().toLocaleTimeString('en-US',{timeZone:'${TZ}',hour:'numeric',minute:'2-digit'});},20000);
})();
</script></body></html>`;
}

function hero(c, x, opts) {
  const s = opts.svc ? svc(opts.svc) : null;
  const len = nameOf(x).length;
  const bg = x.backdrop_path ? IMG + (c.tv ? 'original' : 'w780') + x.backdrop_path : '';
  const k = x.kind + ':' + x.id;
  const icx = !c.tv && opts.never ? ' ic' : '';
  const btns = opts.btns || `${s ? playBtn(c, true, k, opts.svc) : ''}${opts.more ? `<a class="btn${icx}" href="#" data-open="${opts.more.split('/title/')[1].split('?')[0].replace('/', ':')}" aria-label="Info"${s ? '' : ' data-first'}>${ICON.info}${icx ? '' : c.tv ? 'More info' : 'Info'}</a>` : ''}${opts.trailer ? `<a class="btn${icx}" href="${opts.trailer}" target="_blank" rel="noopener" aria-label="Trailer"${s ? '' : ' data-first'}>${ICON.trailer}${icx ? '' : 'Trailer'}</a>` : ''}${s || c.env.S.our.has(k) ? actBtn(c, 'our', k, { ic: 1 }) : actBtn(c, 'later', k, { ic: 1 })}${actBtn(c, 'loved', k, { ic: 1, bare: 1 })}${opts.never ? actBtn(c, 'nope', k, { ic: 1 }) : ''}${c.tv && opts.extra ? opts.extra : ''}`;
  return `<section class="hero${opts.cls ? ' ' + opts.cls : ''}"><img class="bg" src="${bg}" alt=""><div class="shade"></div><div class="info"><div class="tr">${opts.tag ? `<span class="tag">${esc(opts.tag)}</span>` : ''}${s ? `<span class="svc">${logoImg(s.id, 'sl')}${esc(s.name)}</span>` : ''}</div><h1 class="${len > 34 ? 'xl' : len > 22 ? 'l' : ''}">${esc(nameOf(x))}</h1>${opts.meta ? `<div class="meta">${opts.meta}</div>` : ''}${opts.ov ? `<p class="ov${opts.long ? ' long' : ''}">${esc(opts.ov)}</p>` : ''}<div class="btns">${btns}</div></div></section>`;
}

const fmtRun = (m) => (m ? (m >= 60 ? Math.floor(m / 60) + 'h ' + (m % 60 ? (m % 60) + 'm' : '') : m + 'm').trim() : '');

async function myNewEpisodes(c) {
  const env = c.env, S = env.S, now = Date.now(), seen = new Map();
  const take = (r) => { if (r && r.kind === 'tv') { const k = 'tv:' + r.tid; if (!S.hide.has(k) && !seen.has(k)) seen.set(k, r); } };
  for (const r of S.our.values()) take(r);
  for (const m of Object.values(S.loved || {})) for (const r of m.values()) take(r);
  for (const r of S.together.values()) take(r);
  for (const r of (S.played || new Map()).values()) take(r);
  const keys = [...seen.keys()].slice(0, 40);
  if (!keys.length) return [];
  const have = new Map();
  const q = 'SELECT k,v,at FROM links WHERE k IN (' + keys.map((_, i) => '?' + (i + 1)).join(',') + ')';
  for (const x of ((await env.DB.prepare(q).bind(...keys.map((k) => 'ep:' + k)).all().catch(() => null)) || {}).results || []) have.set(x.k.slice(3), x);
  const stale = keys.filter((k) => !have.has(k) || now - have.get(k).at > 12 * 36e5).slice(0, 4);
  const got = await Promise.all(stale.map((k) => tmdb(env, '/tv/' + k.split(':')[1], { language: 'en-US' }).catch(() => null)));
  const ins = [];
  stale.forEach((k, i) => { const d = got[i]; if (!d) return; const ep = d.last_episode_to_air || {}; const v = JSON.stringify({ d: ep.air_date || '', s: ep.season_number || 0, e: ep.episode_number || 0 }); have.set(k, { v, at: now }); ins.push(env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind('ep:' + k, v, now)); });
  if (ins.length) await env.DB.batch(ins).catch(() => {});
  const out = [];
  for (const k of keys) { const h = have.get(k); if (!h) continue; let j = {}; try { j = JSON.parse(h.v); } catch (e) {} const t = j.d ? Date.parse(j.d) : 0; if (t && now - t < 14 * 864e5 && t <= now + 864e5) out.push({ r: seen.get(k), t, j }); }
  return out.sort((a, b) => b.t - a.t).map((x) => ({ ...asTile(x.r), sub2: 'Season ' + x.j.s + ' · Episode ' + x.j.e }));
}


// "Coming soon": films with a US digital or TV release in the next 5 weeks (TMDB). Saving one keeps it in the Queue's
// "Coming soon" tab; it moves into the Queue by itself when it lands on one of your services (checkWaiting).
async function comingFetch(env) {
  const start = addDays(0), end = addDays(35);
  const pages = await Promise.all([1, 2, 3].map((page) => tmdb(env, '/discover/movie', { region: 'US', with_release_type: '4|6', 'release_date.gte': start, 'release_date.lte': end, sort_by: 'popularity.desc', include_adult: 'false', language: 'en-US', page }).catch(() => null)));
  const out = [], seen = new Set();
  for (const d of pages) for (const x of (d && d.results) || []) {
    if (!x.poster_path || seen.has(x.id)) continue;
    seen.add(x.id);
    const date = x.release_date && x.release_date >= start ? x.release_date : start;
    out.push({ id: x.id, kind: 'movie', title: x.title || '', poster_path: x.poster_path, backdrop_path: x.backdrop_path || '', release_date: x.release_date || '', genre_ids: x.genre_ids || [], original_language: x.original_language || '', origin_country: [], vote_average: x.vote_average || 0, vote_count: x.vote_count || 0, date, svc: null });
  }
  out.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return out.slice(0, 60);
}
async function comingSoon(env, ctx) {
  const had = await env.UI.get('coming:v1', 'json').catch(() => null);
  const fresh = had && Date.now() - (had.at || 0) < 12 * 3600e3;
  const refresh = async () => { const l = await comingFetch(env); if (l.length) await env.UI.put('coming:v1', JSON.stringify({ at: Date.now(), l })).catch(() => {}); return l; };
  if (fresh) return had.l;
  if (had && ctx) { ctx.waitUntil(refresh().catch(() => {})); return had.l; }
  return await refresh().catch(() => (had ? had.l : []));
}

const AIP_SYS = 'You are a film and TV expert picking what one person will love. Reply with ONLY one JSON object: {"matches": [{"title": exact English title, "year": release year, "kind": "movie" or "tv"}]}. Every title must be real. Each match only title, year and kind.';
function pickAsk(env) {
  const S = env.S || {}, u = S.u || 'tv', p = profileOf(u) || { name: 'this person', likes: [], avoid: [] };
  const gn = (gs) => [...new Set(gs.map((g) => GENRES[g]).filter(Boolean))].join(', ');
  const loves = [...((S.loved || {})[u] || new Map()).values()].map((r) => r.title).filter(Boolean);
  const nope = [...((S.nope || {})[u] || new Map()).values()].map((r) => r.title).filter(Boolean);
  const q = 'Suggest 30 films and TV series for ' + p.name + '. ' +
    (p.likes.length ? 'They love: ' + gn(p.likes) + '. ' : '') +
    'They do NOT want: ' + [gn(p.avoid), 'reality TV', 'non-English titles'].filter(Boolean).join(', ') + '. ' +
    (loves.length ? 'Titles they love: ' + loves.slice(0, 25).join(', ') + '. ' : '') +
    (nope.length ? 'Not for them, and nothing like these: ' + nope.slice(0, 40).join(', ') + '. ' : '') +
    'Do not list any title named above. Mix well-known classics with less obvious gems, films and series, all well reviewed.';
  let h = 0; const sig = u + '#' + loves.join('|') + '#' + nope.join('|') + '#' + p.likes.join('.') + '#' + p.avoid.join('.');
  for (let i = 0; i < sig.length; i++) h = (h * 31 + sig.charCodeAt(i)) | 0;
  return { q, u, key: 'aipick:v1:' + u + ':' + new Date().toISOString().slice(0, 10) + ':' + (h >>> 0).toString(36) };
}
async function pickBuild(env, ask) {
  let why = '';
  const run = env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: [{ role: 'system', content: AIP_SYS }, { role: 'user', content: ask.q }], max_tokens: 1200, temperature: 0.3 }).catch((e) => { why = String(e && e.message || e).slice(0, 200); return null; });
  const r = await Promise.race([run, new Promise((res) => setTimeout(() => res(null), 26000))]);
  if (!r) return 'ai: ' + (why || 'timeout');
  let a = r.response;
  if (typeof a === 'string') { const m = a.match(/\{[\s\S]*\}/); if (!m) return 'no json'; try { a = JSON.parse(m[0]); } catch (e) { return 'bad json'; } }
  const mt = ((a && a.matches) || []).filter((m) => m && m.title).slice(0, 22); // two outside calls each: stay well under the per-request limit
  const got = await Promise.all(mt.map(async (m) => {
    const k = m.kind === 'tv' ? 'tv' : 'movie';
    const qp = { query: String(m.title), include_adult: 'false', language: 'en-US' };
    if (parseInt(m.year, 10) > 1900) qp[k === 'movie' ? 'primary_release_year' : 'first_air_date_year'] = parseInt(m.year, 10);
    let d = await tmdb(env, '/search/' + k, qp).catch(() => null);
    let x = d && (d.results || [])[0];
    if (!x) { delete qp.primary_release_year; delete qp.first_air_date_year; d = await tmdb(env, '/search/' + k, qp).catch(() => null); x = d && (d.results || [])[0]; }
    if (!x || !x.poster_path) return null;
    const w = await whereIs(env, k, x.id).catch(() => null);
    if (!w || !w.mine.length) return null;
    return { id: x.id, kind: k, title: x.title, name: x.name, poster_path: x.poster_path, backdrop_path: x.backdrop_path || '', release_date: x.release_date, first_air_date: x.first_air_date, genre_ids: x.genre_ids || [], original_language: x.original_language, origin_country: x.origin_country || [], vote_average: x.vote_average || 0, svc: w.mine[0] };
  }));
  const list = got.filter(Boolean);
  if (list.length) await env.UI.put(ask.key, JSON.stringify(list), { expirationTtl: 3 * 86400 }).catch(() => {});
  if (list.length) await env.UI.put('aipick:last:' + ask.u, JSON.stringify(list)).catch(() => {});
  return 'ok ' + mt.length + ' asked, ' + list.length + ' on your services';
}
async function aiPicks(c) {
  const env = c.env, ask = pickAsk(env);
  let list = await env.UI.get(ask.key, 'json').catch(() => null);
  if (!list) {
    c.__aipick = 1; // the page asks for a fresh list in a request of its own (see /api/aipick)
    list = await env.UI.get('aipick:last:' + ask.u, 'json').catch(() => null);
  }
  const S = env.S, bad = (k) => S.hide.has(k) || S.our.has(k) || S.waiting.has(k) || (S.played && S.played.has(k)) || ((S.nope || {})[ask.u] || new Map()).has(k) || ((S.loved || {})[ask.u] || new Map()).has(k) || (env.OWNSET && env.OWNSET.has(k));
  return (list || []).filter((x) => !bad(x.kind + ':' + x.id) && okOrigin(x, env) && !(x.genre_ids || []).some((g) => avoidsOf(ask.u).includes(g) || g === 10764));
}
async function pageHome(c) {
  const env = c.env, today = addDays(0);
  const [recent, keep, both, newMov, popMov] = await Promise.all([
    disco(env, 'tv', { 'air_date.gte': addDays(-6), 'air_date.lte': addDays(1), with_original_language: 'en', 'vote_count.gte': 20 }),
    disco(env, 'tv', { with_original_language: 'en', 'vote_count.gte': 300 }),
    disco(env, 'movie', { 'vote_count.gte': 800, 'vote_average.gte': 7 }),
    disco(env, 'movie', { 'primary_release_date.gte': addDays(-60), 'primary_release_date.lte': today, 'vote_count.gte': 10 }),
    disco(env, 'movie', { 'vote_count.gte': 100 }, null, 2),
  ]);
  await jwmLoad(env);
  const arrK = await env.UI.get('arrived:v1', 'json').catch(() => null);
  if (!arrK || Date.now() - arrK.at > 6 * 36e5) c.__arrwarm = 1;
  const onMine = (x) => { const j = JWM.get('movie:' + x.id); return !j || Date.now() - j.at > 4 * 864e5 || j.m.some((s) => SERVICES.some((v) => v.id === s)); };
  const arrived = ((arrK && arrK.list) || []).filter((x) => SERVICES.some((v) => v.id === x.svc) && okOrigin(x, env) && !(x.genre_ids || []).includes(10402) && !isMarvel({ ...x, kind: 'movie' }, env) && onMine(x)); // no concert films (same rule as Coming soon)
  const arrIds = new Set(arrived.map((x) => String(x.id)));
  const newRow = [...arrived, ...newMov.filter((x) => onMine(x) && !arrIds.has(String(x.id)))];
  let h = null;
  const heroSvc = (d, k) => pinOf(env, k) || jwFix(whereFrom(((d['watch/providers'] || {}).results || {}).US), k).mine[0] || null;
  const T0 = await taste(c).catch(() => null);
  const nope = (x) => !!(T0 && T0.veto && T0.veto(x.kind + ':' + x.id)); // "Not interested" teaches the rows (see nopeVeto)
  {
    const S = env.S, inLists = (k) => S.our.has(k) || S.hide.has(k) || (S.watched && S.watched.has(k)) || (S.played && S.played.has(k)) || S.together.has(k) || !!(env.OWNSET && env.OWNSET.has(k)) || Object.values(S.loved || {}).some((m) => m.has(k));
    const okM = (x) => x && x.kind !== 'tv' && !(x.genre_ids || []).includes(16) && !inLists('movie:' + x.id) && !isMarvel({ ...x, kind: 'movie' }, env) && !nope({ ...x, kind: 'movie' });
    const gm = new Map();
    try { for (const r of ((await env.DB.prepare('SELECT k,g FROM meta').all()).results || [])) gm.set(r.k, r.g ? String(r.g).split('.').map(Number) : []); } catch (e) {}
    const gw = new Map();
    const tal = (keys, w) => { for (const k of keys) for (const g of gm.get(k) || []) gw.set(g, (gw.get(g) || 0) + w); };
    for (const w of Object.keys(S.loved || {})) tal(S.loved[w].keys(), 3);
    tal(S.our.keys(), 2); tal(S.together.keys(), 2); if (S.played) tal(S.played.keys(), 1); if (env.OWNSET) tal(env.OWNSET.keys ? env.OWNSET.keys() : [...env.OWNSET], 3);
    tal(S.never.keys(), -2); for (const w of Object.keys(S.nope || {})) tal(S.nope[w].keys(), -2);
    const top = Math.max(1, ...gw.values());
    const fitL = (T0 ? [...(T0.forTwo || []), ...(T0.forMe || [])] : []).filter((x) => x.kind === 'movie').filter(okM);
    const fitIds = new Set(fitL.map((x) => String(x.id)));
    const score = (x) => { const gs = x.genre_ids || []; const gf = gs.length ? gs.reduce((a, g) => a + (gw.get(g) || 0), 0) / gs.length / top : 0; return gf * 3 + (x.vote_average || 0) / 2 + (fitIds.has(String(x.id)) ? 4 : 0) - (gs.some((g) => avoidsOf(S.u).includes(g)) ? 6 : 0); };
    const pool = newRow.filter(okM).filter((x) => x.backdrop_path && (x.vote_average || 0) >= 6.3 && (x.vote_count || 0) >= 30).map((x) => [x, score(x)]).sort((p, q) => q[1] - p[1]).slice(0, 24).map((e) => [e[0], 'New movie']); // the best 24 take turns (18 Dec 2026; it was 8)
    if (pool.length < 4) { const had = new Set(pool.map((p) => p[0].id)); for (const x of [...fitL, ...both.filter(okM)]) { if (pool.length >= 8) break; if (!had.has(x.id)) { had.add(x.id); pool.push([x, 'Movie pick']); } } }
    const tryM = async (x, tag) => {
      const d = await tmdb(env, '/movie/' + x.id, { append_to_response: 'watch/providers' }).catch(() => null);
      if (!d || !d.backdrop_path || (d.genres || []).some((g) => g.id === 16)) return;
      const sv = heroSvc(d, 'movie:' + x.id);
      if (sv) h = { x: { ...d, kind: 'movie' }, ep: null, tag, svc: sv, meta: [esc(yearOf(d)), esc(fmtRun(d.runtime)), esc((d.genres || []).slice(0, 2).map((g) => g.name).join(', '))].filter(Boolean).join(' · ') };
    };
    const start = pool.length ? Math.floor(Date.now() / 12e5) % pool.length : 0; // a new one every 20 minutes (it was 2 hours)
    for (let n = 0; n < Math.min(6, pool.length) && !h; n++) { const [x, tag] = pool[(start + n) % pool.length]; await tryM(x, tag); }
    for (const x of popMov.filter(okM).slice(0, 3)) { if (h) break; await tryM(x, 'Movie pick'); }
    // The film at the top is not repeated in the suggestion rows under it.
    if (h && T0) { const out = (l) => (l || []).filter((x) => !(x.kind === 'movie' && String(x.id) === String(h.x.id))); T0.forMe = out(T0.forMe); T0.forTwo = out(T0.forTwo); if (T0.because) T0.because.items = out(T0.because.items); }
  }
  const used = new Set(h ? [h.x.kind + ':' + h.x.id] : []);
  const uniq = (l, n = 20) => l.filter((x) => { const k = x.kind + ':' + x.id; if (used.has(k)) return false; used.add(k); return true; }).slice(0, n);
  let main = c.tv ? '' : `<div class="mh"><h1>${LOGO}Our Screen</h1><span class="mhr"><a class="fs" href="#" data-fresh>${ICON.reset}Fresh start</a><a class="mi" href="${L(c, '/settings')}" aria-label="Settings">${ICON.gear}</a></span></div>`;
  const card = await homeCard(c, { movies: newMov, shows: recent });
  if (card) main += card;
  else if (h) {
    const ep = h.ep;
    const meta = ep ? `Season ${ep.season_number} · Episode ${ep.episode_number}${ep.name && !/^Episode \d+$/.test(ep.name) ? ' · ' + esc(ep.name) : ''}` : (h.meta || '');
    main += hero(c, h.x, { svc: h.svc, tag: h.tag, meta, ov: (ep && ep.overview) || h.x.overview, more: L(c, '/title/' + h.x.kind + '/' + h.x.id), never: !!h.meta });
  }
  const k = uniq(keep, 12), b = uniq(both, 20);
  main += `<div class="rows">`;
  main += row(c, 'Queue', (await queueSorted(c)).map(asTile).slice(0, 12), 'poster', { all: L(c, '/list'), keep: 1 });
  main += row(c, 'Keep watching', [...env.S.played.values()].sort((x, y) => y.at - x.at).slice(0, 12).map((r) => ({ ...asTile(r), svc: xj(r.extra).svc || null })), 'wide', { kw: 1 });
  if (c.__arrwarm) main += '<img src="' + L(c, '/api/arrwarm') + '" alt="" width="1" height="1" style="position:absolute;opacity:0;pointer-events:none">';
  if (c.env.__heroStale) main += '<img src="' + L(c, '/api/herowarm') + '" alt="" width="1" height="1" style="position:absolute;opacity:0;pointer-events:none">';
  main += row(c, 'New on your services', uniq(newRow.filter((x) => !nope(x))), c.tv ? 'wide' : 'poster', { all: L(c, '/browse?k=movie&r=1') });
  main += row(c, 'Popular on your services', uniq(popMov.filter((x) => onMine(x) && !nope(x))), 'poster', { all: L(c, '/browse?k=movie&r=0') });
  const T = T0;
  if (T) {
    const lovesBoth = Object.keys(env.S.loved).filter((w) => env.S.loved[w].size).length > 1;
    const aiMe = env.S.u && aiPicksOn(env) ? await aiPicks(c).catch(() => []) : [];
    const forMe = aiMe.length >= 8 ? aiMe : T.forMe;
    if (c.__aipick) main += '<img src="' + L(c, '/api/aipick') + '" alt="" width="1" height="1" style="position:absolute;opacity:0;pointer-events:none">';
    if (forMe.length) main += row(c, 'For you, ' + nm(env.S.u), forMe, 'poster');
    if (c.tv && T.forTwo.length) main += row(c, PROFILES.length > 1 ? 'For everyone' : 'More for you', T.forTwo, 'wide');
    if (!c.tv && lovesBoth && T.forTwo.length) main += row(c, 'For everyone', T.forTwo, 'poster');
  }
  main += row(c, 'Our purchases', (c.env.OWN || []).slice(0, 20), c.tv ? 'wide' : 'poster', { all: L(c, '/purchases') });
  // The Watch together row is gone with the whole feature (see loadState).
  const mineNew = await myNewEpisodes(c).catch(() => []);
  if (mineNew.length) main += `<section class="row"><div class="rh"><h2>New episodes of your shows</h2></div><div class="rl">${mineNew.map((x) => tile(c, x, 'wide', { sub: x.sub2 })).join('')}</div></section>`;
  // The two YouTube rows ("My YouTube list", "YouTube recently watched") are off Home since 18 Dec 2026. YouTube itself stays where it was (News, Various).
  {
    const today = new Date().toISOString().slice(0, 10);
    const cs = (await comingSoon(c.env, c.ctx).catch(() => [])).filter((x) => x.date >= today && okOrigin(x, c.env) && !c.env.S.hide.has('movie:' + x.id) && !c.env.S.waiting.has('movie:' + x.id) && !c.env.S.our.has('movie:' + x.id) && (x.genre_ids || []).length && !/\bvs\.?\s|\bWWE\b|\bUFC\b|\bRaw\b|Rematch|Countdown Concert/i.test(x.title || ''));
    const md = (d) => new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
    if (cs.length) main += '<section class="row"><div class="rh"><h2>Coming soon</h2></div><div class="rl">' + cs.map((x) => tile(c, x, 'poster', { sub: md(x.date) + (x.svc && svc(x.svc) ? ' · ' + svc(x.svc).name : '') })).join('') + '</div></section>';
  }
  main += credit() + '</div>';
  return shell(c, 'Home', main, { tab: 'home' });
}

const credit = () => '';

function chips(c, kind, sid) {
  if (!c.tv) return chipsAll(c, kind, sid);
  const cur = sid ? svc(sid) : null;
  return `<div class="chips"><a class="chip pick${cur ? '' : ' txt'}" href="#" data-svcs>${cur ? logoImg(sid, 'cl') + '<span>' + esc(cur.name) + '</span>' : 'All services'}<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></a></div><template id="svcs"><div class="cf svcs"><h2>${kind === 'movie' ? 'Movies' : 'Shows'} from</h2>${chipsAll(c, kind, sid)}</div></template>`;
}
function chipsAll(c, kind, sid) {
  const base = kind === 'movie' ? '/movies' : '/shows';
  const seg = c.tv ? '' : `<div class="seg"><a class="${kind === 'movie' ? 'on' : ''}" href="${L(c, '/movies' + (sid ? '?s=' + sid : ''))}">Movies</a><a class="${kind === 'tv' ? 'on' : ''}" href="${L(c, '/shows' + (sid ? '?s=' + sid : ''))}">Shows</a></div>`;
  return `${seg}<div class="chips"><a class="chip txt${sid ? '' : ' on'}" href="${L(c, base)}">All services</a>${(c.env.OWN || []).some((x) => x.kind === kind) ? `<a class="chip txt" href="${L(c, '/purchases')}">Our purchases</a>` : ''}${SERVICES.map((s) => `<a class="chip${sid === s.id ? ' on' : ''}" href="${L(c, base + '?s=' + s.id)}">${logoImg(s.id, 'cl')}<span>${esc(s.name)}</span></a>`).join('')}</div>`;
}

async function f1Weekend(env) {
  try { const hit = await env.UI.get('f1wk', 'json'); if (hit && Date.now() - hit.at < 12e5) return hit; } catch (e) {}
  let out = null;
  try {
    const r = await fetch('https://tv.apple.com/us/channel/formula-1/tvs.sbd.241000', { headers: { 'accept-language': 'en-US,en', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' } });
    const h = await r.text();
    const a = h.indexOf('id="serialized-server-data"'), b = h.indexOf('>', a), e = h.indexOf('</script>', b);
    const d = JSON.parse(h.slice(b + 1, e));
    let shelf = null;
    const walk = (o, dp) => { if (shelf || !o || typeof o !== 'object' || dp > 60) return; if (o.header && Array.isArray(o.items) && String(o.header.url || '').indexOf('F1WeekendSchedule') >= 0) { shelf = o; return; } for (const k in o) walk(o[k], dp + 1); };
    walk(d, 0);
    const ds = {};
    const walk2 = (o, dp) => { if (!o || typeof o !== 'object' || dp > 60) return; if (o.$kind === 'SuperheroLockup' && o.description && o.segue && o.segue.destination && o.segue.destination.id) ds[String(o.segue.destination.id)] = String(o.description); for (const k in o) walk2(o[k], dp + 1); };
    walk2(d, 0);
    if (shelf) {
      const when = (x) => { const s2 = ((x.subtitle && x.subtitle.items) || []).find((i) => i && i.isoDatetime); return (x.badge && x.badge.isoDatetime) || (s2 && s2.isoDatetime) || ''; };
      const short = (t) => { t = String(t || ''); const i = t.indexOf(':'); return i >= 0 ? t.slice(i + 1).trim() : t; };
      const ev = shelf.items.filter((x) => x && x.segue && String(x.segue.url || '').indexOf('/sporting-event/') >= 0 && when(x)).map((x) => ({ id: String(x.id), ft: String(x.title || ''), t: short(x.title), u: String(x.segue.url).split('?')[0], img: x.artwork && x.artwork.template ? x.artwork.template.replace('{w}x{h}', '704x396').replace('{f}', 'jpg') : '', st: x.broadcastState || '', at: when(x), ds: ds[String(x.id)] || '' })).sort((p, q) => (p.at < q.at ? -1 : 1));
      if (ev.length) out = { at: Date.now(), gp: (shelf.header && shelf.header.title) || 'Formula 1', ev };
    }
  } catch (e) {}
  if (out) { try { await env.UI.put('f1wk', JSON.stringify(out)); } catch (e) {} return out; }
  try { return await env.UI.get('f1wk', 'json'); } catch (e) { return null; }
}
function f1Row(c, f1) {
  const fmt = (o) => new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: TZ }, o));
  const sub = (e) => { const t = Date.parse(e.at); if (e.st === 'live') return 'Live now'; if (t > Date.now()) return fmt({ weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date(t)); return 'Replay · ' + fmt({ weekday: 'short', month: 'short', day: 'numeric' }).format(new Date(t)); };
  return '<section class="row"><div class="rh"><h2>Formula 1 · ' + esc(f1.gp) + '</h2></div><div class="rl">' + f1.ev.map((e) => '<a class="tile wide" href="#" data-play="f1:' + esc(e.id) + ':appletv"><span class="pic">' + (e.img ? '<img class="im" loading="lazy" src="' + esc(e.img) + '" alt="">' : '<span class="pt">' + esc(e.t) + '</span>') + '</span><span class="cap">' + esc(e.t) + '</span><span class="sub">' + esc(sub(e)) + '</span></a>').join('') + '</div></section>';
}

function f1Hero(c, f1) {
  const now = Date.now(), ev = f1.ev || [];
  const live = ev.find((e) => e.st === 'live'), next = ev.find((e) => Date.parse(e.at) > now);
  const race = ev.slice().reverse().find((e) => /race/i.test(e.t)) || ev[ev.length - 1];
  const e = live || next || race;
  const fmt = (o) => new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: TZ }, o)).format(new Date(Date.parse(e.at)));
  const tag = live ? 'Formula 1 · Live now' : next ? 'Formula 1 · Next up' : 'Formula 1 · Replay';
  const when = live ? 'Live now' : next ? fmt({ weekday: 'long', hour: 'numeric', minute: '2-digit' }) : fmt({ weekday: 'long', month: 'short', day: 'numeric' });
  const big = e.img && e.img.indexOf('/704x396') > 0 ? e.img.split('/704x396')[0] + (c.tv ? '/1920x1080sr.jpg' : '/1280x720sr.jpg') : '';
  return hero(c, { kind: 'f1', id: 'gp', title: f1.gp, backdrop_path: '' }, { svc: 'appletv', tag, meta: esc(e.t) + ' · ' + esc(when), ov: e.ds || 'Practice, Qualifying and the Race, live and as replays. Every session is in the Formula 1 row at the bottom.', btns: playBtn(c, true, 'f1:' + e.id, 'appletv') }).replace('<img class="bg" src=""', '<img class="bg" src="' + esc(big) + '"');
}

function f1RaceWeekend(f1) {
  const ev = (f1 && f1.ev) || [];
  const race = ev.slice().reverse().find((e) => /race/i.test(e.t));
  if (!race) return false;
  const rt = Date.parse(race.at);
  if (!rt) return false;
  const dayOf = (t) => new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(t));
  const wdOf = (t) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(new Date(t));
  let fri = null;
  for (let d = 0; d < 7; d++) { if (wdOf(rt - d * 864e5) === 'Fri') { fri = dayOf(rt - d * 864e5); break; } }
  const today = dayOf(Date.now());
  return !!fri && today >= fri && today <= dayOf(rt);
}

async function pageBrowse(c, kind, sid) {
  const env = c.env;
  const defs = rowsFor(kind);
  // Rows after the first two show a different TMDB page (1 to 3) every 12 hours, so they are not the same 20 titles every day (18 Dec 2026).
  // A page with fewer than 8 titles falls back to page 1. At most 20 such second lookups a page: Cloudflare's free plan allows about 50 outside lookups per request.
  const turn = Math.floor(Date.now() / 432e5);
  let spare = 20;
  const veto = nopeVeto(env, await recsCache(env), !!env.S.u); // "Not interested" teaches the rows (see nopeVeto)
  const lists = await Promise.all(defs.map(async (d, i) => { const q = await rowQuery(env, d).catch(() => null); if (!q) return []; const pg = i < 2 ? 1 : 1 + (turn + i) % 3; let l = await disco(env, kind, q, sid, pg); if (l.length < 8 && pg > 1 && spare-- > 0) l = await disco(env, kind, q, sid, 1); return l.filter((x) => !veto(kind + ':' + x.id)); }));
  const pop = lists[0];
  const f1d = kind === 'tv' && (!sid || sid === 'appletv') ? await f1Weekend(env).catch(() => null) : null;
  const f1on = !!(f1d && f1d.ev && f1d.ev.length);
  const f1top = f1on && f1RaceWeekend(f1d);
  // The top spot takes turns through the 16 most popular titles not seen, queued or hidden, a new one every 20 minutes (it was always number 1).
  const hpool = pop.filter((x) => { const k = kind + ':' + x.id; return x.backdrop_path && !env.S.hide.has(k) && !env.S.our.has(k) && !(env.S.watched && env.S.watched.has(k)) && !(env.S.played && env.S.played.has(k)); }).slice(0, 16);
  const hx = f1top || !hpool.length ? null : hpool[Math.floor(Date.now() / 12e5) % hpool.length];
  const word = kind === 'movie' ? 'Movies' : 'Shows';
  let main = c.tv ? '' : `<h1 class="ph">${word}</h1>${chips(c, kind, sid)}`;
  if (hx) {
    let s = sid;
    if (!s) { const w = await whereIs(env, kind, hx.id); s = w.mine[0] || null; }
    main += hero(c, hx, { svc: s, tag: sid ? 'Popular on ' + svc(sid).name : 'Popular on your services', meta: [yearOf(hx), genreOf(hx)].filter(Boolean).join(' · '), ov: hx.overview, more: L(c, '/title/' + kind + '/' + hx.id), never: true });
  }
  if (f1top) main += f1Hero(c, f1d);
  main += `<div class="rows">${c.tv ? chips(c, kind, sid) : ''}`;
  const SCIFI_ROWS = ['Mind-bending sci-fi', 'Space and astronauts', 'AI and robots', 'Sci-fi classics'];
  (await tasteOrder(env, kind, defs)).filter((i) => !avoidsSci(env.S.u) || SCIFI_ROWS.indexOf(defs[i][0]) < 0).forEach((i) => {
    const title = defs[i][0];
    const items = i === 0 ? lists[i].filter((x) => x !== hx) : lists[i];
    main += row(c, title, items, 'poster', { all: L(c, `/browse?k=${kind}&r=${i}${sid ? '&s=' + sid : ''}`) });
  });
  if (kind === 'tv' && (!sid || sid === 'appletv')) { if (f1on) main += f1Row(c, f1d); }
  main += credit() + '</div>';
  return shell(c, word, main, { tab: c.tv ? (kind === 'movie' ? 'movies' : 'shows') : 'browse' });
}

async function pageGrid(c, url) {
  const kind = url.searchParams.get('k') === 'tv' ? 'tv' : 'movie';
  const r = Math.max(0, Math.min(rowsFor(kind).length - 1, parseInt(url.searchParams.get('r') || '0', 10) || 0));
  const sid = svc(url.searchParams.get('s') || '') ? url.searchParams.get('s') : null;
  const p = Math.max(1, Math.min(20, parseInt(url.searchParams.get('p') || '1', 10) || 1));
  const def = rowsFor(kind)[r], title = def[0];
  const rq = await rowQuery(c.env, def).catch(() => null);
  const f = () => ({ ...(rq || {}) });
  const [a, b] = rq ? await Promise.all([disco(c.env, kind, f(), sid, p * 2 - 1), disco(c.env, kind, f(), sid, p * 2)]) : [[], []];
  const veto = nopeVeto(c.env, await recsCache(c.env), !!c.env.S.u), raw = a.concat(b);
  const items = raw.filter((x) => !veto(kind + ':' + x.id));
  const word = kind === 'movie' ? 'movies' : 'shows';
  const q = (np) => L(c, `/browse?k=${kind}&r=${r}${sid ? '&s=' + sid : ''}&p=${np}`);
  const main = `<h1 class="ph">${esc(title)} <span>${word}${sid ? ' on ' + esc(svc(sid).name) : ''}</span></h1><div class="grid">${items.map((x) => tile(c, x, 'poster')).join('')}</div><div class="pager">${p > 1 ? `<a class="btn" href="${q(p - 1)}">Back</a>` : ''}${raw.length >= 38 ? `<a class="btn play" href="${q(p + 1)}">Show more</a>` : ''}</div>${credit()}`;
  return shell(c, title, main, { back: true, tab: c.tv ? (kind === 'movie' ? 'movies' : 'shows') : 'browse', pad: true });
}

// IMDb rating through OMDb, only when the optional OMDB_KEY secret is set (free key at omdbapi.com). Kept 3 days.
async function imdbRating(env, tt) {
  if (!env.OMDB_KEY || !/^tt\d{5,10}$/.test(tt)) return null;
  const key = 'imdb:' + tt;
  const had = await env.DB.prepare('SELECT v, at FROM links WHERE k=?1').bind(key).first().catch(() => null);
  if (had && had.v && Date.now() - had.at < 3 * 864e5) { try { return JSON.parse(had.v); } catch (e) {} }
  const j = await fetch('https://www.omdbapi.com/?i=' + tt + '&apikey=' + encodeURIComponent(env.OMDB_KEY)).then((x) => (x.ok ? x.json() : null)).catch(() => null);
  const r = j && parseFloat(j.imdbRating);
  if (!(r > 0)) return had && had.v ? JSON.parse(had.v) : null;
  const o = { r, v: parseInt(String(j.imdbVotes || '0').replace(/,/g, ''), 10) || 0 };
  await env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind(key, JSON.stringify(o), Date.now()).run().catch(() => {});
  return o;
}
async function watchedAdd(env, kind, id, name, d) {
  const r = await env.DB.prepare("SELECT at, extra FROM items WHERE list='watched' AND kind=?1 AND tid=?2").bind(kind, +id).first().catch(() => null);
  const now = Date.now(), ex = r ? xj(r.extra) : {};
  if (r && ex.n && now - (r.at || 0) < 6 * 36e5) return;
  ex.n = (ex.n || 0) + 1;
  await env.DB.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind('watched', kind, +id, name, (d && d.poster_path) || '', (d && d.backdrop_path) || '', (d && (d.release_date || d.first_air_date)) || '', 'tv', now, JSON.stringify(ex)).run();
}
async function watchedLine(env, kind, id) {
  const r = await env.DB.prepare("SELECT at, extra FROM items WHERE list='watched' AND kind=?1 AND tid=?2").bind(kind, +id).first().catch(() => null);
  if (!r) return '';
  const ex = xj(r.extra), n = ex.n || 0;
  if (!n) return 'You have seen this';
  const day = new Date(r.at).toLocaleDateString('en-US', { timeZone: 'America/Los_Angeles', month: 'short', day: 'numeric', year: 'numeric' });
  return n > 1 ? 'You watched this ' + n + ' times · last ' + esc(day) : 'You watched this · ' + esc(day);
}
async function titleInfo(env, kind, id) {
  const d = await tmdb(env, '/' + kind + '/' + id, { language: 'en-US', append_to_response: 'credits,videos,recommendations,watch/providers,external_ids,' + (kind === 'movie' ? 'release_dates' : 'content_ratings') });
  const w0 = whereFrom(((d['watch/providers'] || {}).results || {}).US);
  PROV.set(kind + ':' + id, w0);
  const w = goneFix(env, kind + ':' + id, jwFix(w0, kind + ':' + id));
  let cert = '';
  if (kind === 'movie') { const us = ((d.release_dates || {}).results || []).find((r) => r.iso_3166_1 === 'US'); cert = us ? (us.release_dates.find((x) => x.certification) || {}).certification || '' : ''; }
  else { const us = ((d.content_ratings || {}).results || []).find((r) => r.iso_3166_1 === 'US'); cert = us ? us.rating : ''; }
  const len = kind === 'movie' ? fmtRun(d.runtime) : (d.number_of_seasons ? d.number_of_seasons + (d.number_of_seasons === 1 ? ' season' : ' seasons') : '') + (d.number_of_episodes ? (d.number_of_seasons ? ' · ' : '') + d.number_of_episodes + (d.number_of_episodes === 1 ? ' episode' : ' episodes') : '');
  const tt = d.imdb_id || (d.external_ids || {}).imdb_id || '';
  const im = tt ? await imdbRating(env, tt).catch(() => null) : null;
  const sc = im && im.r ? Number(im.r) : d.vote_count >= 20 ? Number(d.vote_average) : 0;
  const score = sc ? `<span class="score">★ ${sc.toFixed(1)}</span>` : '';
  const meta = [score, esc(yearOf(d)), cert ? `<span class="cert">${esc(cert)}</span>` : '', esc(len), esc((d.genres || []).slice(0, 3).map((g) => g.name).join(', '))].filter(Boolean).join(' · ');
  const vids = ((d.videos || {}).results || []).filter((v) => v.site === 'YouTube');
  const tr = vids.find((v) => v.type === 'Trailer' && v.official) || vids.find((v) => v.type === 'Trailer') || vids.find((v) => v.type === 'Teaser');
  const who = kind === 'movie' ? ((d.credits || {}).crew || []).filter((p) => p.job === 'Director').map((p) => p.name) : (d.created_by || []).map((p) => p.name);
  const whoP = (kind === 'movie' ? ((d.credits || {}).crew || []).filter((p) => p.job === 'Director') : (d.created_by || [])).map((p) => ({ id: p.id, name: p.name }));
  const seen = await watchedLine(env, kind, id); return { d, w, meta, tr, who, whoP, seen };
}

function whereRow(c, kind, id, w) {
  const pinT = pinOf(c.env, kind + ':' + id);
  const ownedT = c.env.OWNSET && c.env.OWNSET.has(kind + ':' + id);
  const ownPill = (ownedT ? `<a class="wpill mine" href="#" data-play="${kind}:${id}:prime">${logoImg('prime', 'wl')}<span><b>Prime Video</b><small>Owned${(((c.env.OWN || []).find((x) => x.kind === kind && String(x.id) === String(id)) || {}).own) ? ' · ' + esc(((c.env.OWN || []).find((x) => x.kind === kind && String(x.id) === String(id)) || {}).own) : ''}</small></span></a>` : '');
  // the pinned service comes first, also before "Owned on Prime"
  const pinFirst = pinT && pinT !== 'prime';
  const mineIds = (pinT ? [pinT, ...w.mine.filter((x) => x !== pinT)] : w.mine).filter((sid) => !(ownedT && sid === 'prime'));
  const mkPill = (sid) => `<a class="wpill mine" href="#" data-play="${kind}:${id}:${sid}">${logoImg(sid, 'wl')}<span><b>${esc(svc(sid).name)}</b><small>Included in your plan</small></span></a>`;
  const mineH = pinFirst ? mkPill(mineIds[0]) + ownPill + mineIds.slice(1).map(mkPill).join('') : ownPill + mineIds.map(mkPill).join('');
  const otherH = w.other.slice(0, c.tv ? 6 : 8).map((o) => `<a class="wpill" href="#" data-soon="Opening other apps comes with the Fire Stick app (step 3)"><img class="wl" src="${IMG}w154${o.logo}" alt=""><span><b>${esc(o.name)}</b><small>${esc(o.type)}</small></span></a>`).join('');
  const html = `<section class="row"><div class="rh"><h2>Where to watch</h2></div><div class="rl wp">${mineH}${otherH || (mineH ? '' : '<span class="none">Not streaming anywhere in the US right now</span>')}</div></section>`;
  return { html, n: mineIds.length + (ownedT ? 1 : 0) + w.other.length };
}

// The US cinema date (TMDB release_dates, type 3 theatrical or 2 limited), else the main release date.
const usTheat = (d) => { const us = ((d.release_dates || {}).results || []).find((r) => r.iso_3166_1 === 'US'); const t = us && (us.release_dates || []).filter((x) => x.type === 3 || x.type === 2).map((x) => String(x.release_date || '').slice(0, 10)).sort()[0]; return t || d.release_date || ''; };
async function pagePeek(c, kind, id, resume = false) {
  const { d, w, meta, tr, who, whoP, seen } = await titleInfo(c.env, kind, id);
  const pin = pinOf(c.env, kind + ':' + id);
  const owned = (!pin || pin === 'prime') && c.env.OWNSET && c.env.OWNSET.has(kind + ':' + id);
  const s = pin || (owned ? 'prime' : w.mine[0] || null);
  const cast = ((d.credits || {}).cast || []).slice(0, c.tv ? 6 : 8);
  const other = w.other.filter((o) => o.type !== 'Buy').slice(0, 3);
  const ownNote = owned ? ((c.env.OWN || []).find((x) => x.kind === kind && String(x.id) === String(id)) || {}).own : '';
  const where = owned ? `${logoImg('prime', 'wl')}<span><b>Owned</b> · ${ownNote ? esc(ownNote) + ' · ' : ''}in your Prime Video library</span>` : s ? `${logoImg(s, 'wl')}<span>On <b>${esc(svc(s).name)}</b>${esc(leaveNote(kind + ':' + id, s))}</span>` : other.length ? `<span>Not on your services. ${other.map((o) => esc(o.type) + ' on ' + esc(o.name)).join(', ')}</span>` : kind === 'movie' && usTheat(d) > addDays(0) ? '<span>In theaters ' + esc(fmtDay(usTheat(d))) + ' · Save it and you get a banner when it streams</span>' : kind === 'movie' && d.release_date && d.release_date >= addDays(-120) ? '<span>In theaters now · Not streaming yet</span>' : '<span>Not streaming anywhere in the US right now</span>';
  const bg = d.backdrop_path ? IMG + (c.tv ? 'w1280' : 'w780') + d.backdrop_path : d.poster_path ? IMG + 'w780' + d.poster_path : '';
  const K = kind + ':' + id, S = c.env.S;
  const two = !s ? '' : c.tv ? actBtn(c, 'loved', K, { ic: 1, bare: 1 }) + (S.waiting.has(K) ? actBtn(c, 'wait', K) : '') : ['', actBtn(c, 'loved', K), !s || S.waiting.has(K) ? actBtn(c, 'wait', K) : '', S.together.has(K) ? actBtn(c, 'together', K) : ''].join('');
  const rec = ((d.recommendations || {}).results || []).filter((r) => r.poster_path && okOrigin(r, c.env)).map((r) => ({ ...r, kind: r.media_type || kind }));
  const moreLike = row(c, 'More like this', await mineOnly(c.env, rec.slice(0, 20)), 'poster');
  return `<div class="pk" data-po="${d.poster_path ? IMG + 'w342' + d.poster_path : ''}"><div class="pk-top"><img class="pk-bg" src="${bg}" alt=""><div class="pk-sh"></div><a class="pk-x" href="#" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg></a><div class="pk-tt"><h2>${esc(nameOf(d))}</h2><div class="meta">${meta}</div></div></div><div class="pk-body"><div class="btns">${s ? `<a class="btn play" href="#" data-first data-play="${kind}:${id}:${s}">${ICON.play}${resume ? (c.tv ? 'Resume on ' + esc(svc(s).name) : 'Resume on TV') : c.tv ? 'Play on ' + esc(svc(s).name) : 'Play on TV'}</a>` : ''}${tr ? `<a class="btn" href="https://www.youtube.com/watch?v=${tr.key}" target="_blank" rel="noopener"${s ? '' : ' data-first'}>${ICON.trailer}Trailer</a>` : ''}${s || S.our.has(K) ? actBtn(c, 'our', K, { ic: 1 }) : actBtn(c, 'later', K, { ic: 1 })}${actBtn(c, 'nope', K, { ic: 1 })}${c.tv ? two : ''}</div>${!c.tv && two ? `<div class="btns pk-two">${two}</div>` : ''}<div class="pk-where">${where}</div>${seen ? `<p class="by pk-seen">${seen}</p>` : ''}<p class="ov">${esc(d.overview || '')}</p>${who.length ? `<p class="by">${kind === 'movie' ? 'Directed by' : 'Created by'} ${whoP.slice(0, 2).map((p) => `<a class="byl" href="${L(c, '/person/' + p.id)}">${esc(p.name)}</a>`).join(', ')}</p>` : ''}${cast.length ? `<div class="pk-cast">${cast.map((p) => `<a class="pc" href="${L(c, '/person/' + p.id)}"><span class="av">${p.profile_path ? `<img src="${IMG}w185${p.profile_path}" alt="">` : `<span class="ini">${esc(p.name.split(' ').map((x) => x[0]).slice(0, 2).join(''))}</span>`}</span><span class="cap">${esc(p.name)}</span><span class="sub">${esc(p.character || '')}</span></a>`).join('')}</div>` : ''}${moreLike}</div></div>`;
}

async function pageTitle(c, kind, id) {
  const env = c.env;
  const { d, w, meta, tr, who, whoP, seen } = await titleInfo(env, kind, id);
  const x = { ...d, kind };
  const K = kind + ':' + id, pinT = pinOf(env, K);
  const ownedT = (!pinT || pinT === 'prime') && env.OWNSET && env.OWNSET.has(K);
  const sT = pinT || (ownedT ? 'prime' : w.mine[0] || null);
  let main = hero(c, x, { svc: sT, tag: '', meta, ov: d.overview, long: true, trailer: tr ? 'https://www.youtube.com/watch?v=' + tr.key : null, never: true });
  main += '<div class="rows">';
  if (!sT) { const other = w.other.filter((o) => o.type !== 'Buy').slice(0, 3); main += '<p class="by">' + (other.length ? 'Not on your services. ' + other.map((o) => esc(o.type) + ' on ' + esc(o.name)).join(', ') : 'Not streaming anywhere in the US right now') + '</p>'; }
  if (seen) main += '<p class="by">' + seen + '</p>';
  if (who.length) main += `<p class="by">${kind === 'movie' ? 'Directed by' : 'Created by'} ${whoP.slice(0, 3).map((p) => `<a class="byl" href="${L(c, '/person/' + p.id)}">${esc(p.name)}</a>`).join(', ')}</p>`;
  const cast = ((d.credits || {}).cast || []).slice(0, 18);
  if (cast.length) main += `<section class="row"><div class="rh"><h2>Cast</h2></div><div class="rl">${cast.map((p) => `<a class="person" href="${L(c, '/person/' + p.id)}"><span class="av">${p.profile_path ? `<img loading="lazy" src="${IMG}w185${p.profile_path}" alt="">` : `<span class="ini">${esc(p.name.split(' ').map((s) => s[0]).slice(0, 2).join(''))}</span>`}</span><span class="cap">${esc(p.name)}</span><span class="sub">${esc(p.character || '')}</span></a>`).join('')}</div></section>`;
  const rec = ((d.recommendations || {}).results || []).filter((r) => r.poster_path && okOrigin(r, env)).map((r) => ({ ...r, kind: r.media_type || kind }));
  main += row(c, 'More like this', await mineOnly(env, rec.slice(0, 20)), 'poster');
  main += credit() + '</div>';
  return shell(c, nameOf(d), main, { back: true, tab: c.tv ? (kind === 'movie' ? 'movies' : 'shows') : 'browse' });
}

async function pagePerson(c, id) {
  const d = await tmdb(c.env, '/person/' + id, { append_to_response: 'combined_credits' });
  const cr = ((d.combined_credits || {}).cast || []).filter((x) => x.poster_path && (x.media_type === 'movie' || x.media_type === 'tv'));
  const seen = new Set();
  const items = cr.filter((x) => { const k = x.media_type + x.id; if (seen.has(k)) return false; seen.add(k); return mainRole(x) && okOrigin(x, c.env); }).sort(byFame).map((x) => ({ ...x, kind: x.media_type }));
  const mv = items.filter((x) => x.kind === 'movie'), tv = items.filter((x) => x.kind === 'tv');
  const seenD = new Set();
  const dir = ((d.combined_credits || {}).crew || []).filter((x) => (x.job === 'Director' || x.job === 'Creator') && x.poster_path && (x.media_type === 'movie' || x.media_type === 'tv') && okOrigin(x, c.env)).filter((x) => { const k = x.media_type + x.id; if (seenD.has(k)) return false; seenD.add(k); return true; }).sort(byFame).map((x) => ({ ...x, kind: x.media_type }));
  const dirRow = dir.length ? row(c, 'Directed by ' + d.name, dir.slice(0, 30), 'poster') : '';
  const dirFirst = d.known_for_department === 'Directing';
  const main = `<section class="pers"><span class="pp">${d.profile_path ? `<img src="${IMG}h632${d.profile_path}" alt="">` : ''}</span><div><h1>${esc(d.name)}</h1><div class="meta">${esc([d.known_for_department, d.place_of_birth].filter(Boolean).join(' · '))}</div><p class="ov long">${esc(d.biography || '')}</p><div class="btns">${(() => { const on = c.env.S.blocked.some((b) => String(b.pid) === String(id)); return `<a class="btn ic${on ? ' on' : ''}" href="#" data-first data-act="block" data-k="person:${id}" data-on="${on ? 0 : 1}">${ICON.never}${on ? 'Blocked · tap to undo' : 'Never show this actor'}</a>`; })()}</div></div></section><div class="rows">${dirFirst ? dirRow : ''}${row(c, dirFirst ? 'Acted in' : 'Movies', mv.slice(0, 30), 'poster')}${row(c, 'Shows', tv.slice(0, 30), 'poster')}${dirFirst ? '' : dirRow}${credit()}</div>`;
  return shell(c, d.name, main, { back: true, tab: '', pad: true });
}

const LIVE_PAGES = {
  dr: { name: 'DR TV Avisen', src: 'https://drlivedrtvahls.akamaized.net/hls/live/2113613/drlivedrtva/master.m3u8' },
  tv2nord: { name: 'TV2 Nord', src: 'https://cdn.jwplayer.com/live/broadcast/cJacVMvi.m3u8' },
};
function pageLive(id) {
  const ch = LIVE_PAGES[id];
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=1920"><title>${esc(ch.name)} · Our Screen</title><style>html,body{margin:0;height:100%;background:#000;overflow:hidden}video{position:fixed;left:0;top:0;width:100%;height:100%;background:#000;object-fit:contain;outline:none}#m{position:fixed;left:0;right:0;bottom:90px;text-align:center;color:#9a9ca3;font:500 30px -apple-system,"SF Pro Display",Inter,system-ui,sans-serif;display:none}</style></head><body><video id="v" autoplay playsinline></video><div id="m"></div><script src="/tv/hls.js"></script><script>
(function(){var v=document.getElementById('v'),m=document.getElementById('m'),u=${JSON.stringify(ch.src)},h=null,tries=0;
function say(t){m.textContent=t;m.style.display=t?'block':'none';}
function go(){say('');if(window.Hls&&Hls.isSupported()){if(h){try{h.destroy();}catch(e){}}h=new Hls();h.loadSource(u);h.attachMedia(v);h.on(Hls.Events.MANIFEST_PARSED,function(){v.play().catch(function(){});});h.on(Hls.Events.ERROR,function(e,d){if(d&&d.fatal)again();});}else{v.src=u;v.play().catch(function(){});}}
function again(){if(++tries>5){say('The channel is not answering right now. Press Back.');return;}setTimeout(go,2500);}
v.addEventListener('error',function(){if(!(window.Hls&&Hls.isSupported()))again();});v.addEventListener('playing',function(){tries=0;say('');});
document.addEventListener('keydown',function(e){var k=e.key;if(k==='Escape'||k==='Backspace'||k==='BrowserBack'){e.preventDefault();if(history.length>1)history.back();else location.replace('/tv/news');}else if(k==='Enter'||k===' '||k==='MediaPlayPause'){e.preventDefault();if(e.repeat)return;if(v.paused)v.play().catch(function(){});else v.pause();}});
go();})();
</script></body></html>`;
}

function pageNews(c) {
  const card = (n) => `<a class="ncard" href="#" data-play="news:${n.id}:live"><span class="pic${n.contain ? ' light' : ''}"><img class="im${n.contain ? ' contain' : ''}" src="${n.img}" alt=""${n.scale ? ` style="transform:scale(${n.scale})"` : ''}>${n.nolive ? '' : '<span class="live">LIVE</span>'}</span><span class="cap">${esc(n.name)}</span><span class="sub">${n.sub || (n.city || n.area)}</span></a>`;
  const main = `<h1 class="ph">News</h1><section class="nsec"><h2>Local</h2><div class="ngrid rl">${NEWS.filter((n) => n.area === 'Local').map(card).join('')}</div></section><section class="nsec"><h2>National</h2><div class="ngrid rl">${NEWS.filter((n) => n.area === 'National').map(card).join('')}</div></section><section class="nsec"><h2>World</h2><div class="ngrid rl">${NEWS.filter((n) => n.area === 'World').map(card).join('')}<a class="ncard add" href="${L(c, '/settings')}"><span class="pic"><span>${ICON.plus}Add a news channel</span></span><span class="cap">&nbsp;</span></a></div></section>${NEWS.some((n) => n.area === 'Various') ? `<section class="nsec"><h2>Various</h2><div class="ngrid rl">${NEWS.filter((n) => n.area === 'Various').map(card).join('')}</div></section>` : ''}`;
  return shell(c, 'News', main, { tab: 'news', pad: true });
}

// plain-word search: decades, genres, countries, services, movie/show
const GW = { comedy: [35, 35], comedies: [35, 35], funny: [35, 35], drama: [18, 18], dramas: [18, 18], crime: [80, 80], thriller: [53, 9648], thrillers: [53, 9648], horror: [27, 9648], scary: [27, 9648], romance: [10749, 18], romantic: [10749, 18], 'sci-fi': [878, 10765], scifi: [878, 10765], science: [878, 10765], fantasy: [14, 10765], action: [28, 10759], adventure: [12, 10759], documentary: [99, 99], documentaries: [99, 99], docs: [99, 99], family: [10751, 10751], kids: [10751, 10751], animated: [16, 16], animation: [16, 16], cartoon: [16, 16], mystery: [9648, 9648], mysteries: [9648, 9648], detective: [9648, 80], war: [10752, 10768], western: [37, 37], westerns: [37, 37], history: [36, 36], historical: [36, 36], period: [36, 18], music: [10402, 10402], musical: [10402, 10402] };
const CW = { british: 'GB', english: 'GB', uk: 'GB', danish: 'DK', denmark: 'DK', swedish: 'SE', norwegian: 'NO', nordic: 'DK|SE|NO|FI|IS', scandinavian: 'DK|SE|NO|FI|IS', korean: 'KR', french: 'FR', german: 'DE', spanish: 'ES', italian: 'IT', japanese: 'JP', irish: 'IE', australian: 'AU', canadian: 'CA', mexican: 'MX', indian: 'IN' };
function parse(q) {
  const words = q.toLowerCase().replace(/[^a-z0-9\s'-]/g, ' ').split(/\s+/).filter(Boolean);
  const r = { kind: null, g: [], c: null, from: null, to: null, sid: null, rest: [] };
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    let m;
    if (/^(movie|movies|film|films)$/.test(w)) { r.kind = 'movie'; continue; }
    if (/^(series|show|shows|tv)$/.test(w)) { r.kind = 'tv'; continue; }
    if ((m = w.match(/^(?:19)?([2-9]0)'?s$/))) { r.from = 1900 + +m[1]; r.to = r.from + 9; continue; }
    if ((m = w.match(/^(20[0-2]0)'?s$/))) { r.from = +m[1]; r.to = r.from + 9; continue; }
    if ((m = w.match(/^(19[2-9]\d|20[0-2]\d)$/))) { r.from = r.to = +m[1]; continue; }
    if (GW[w]) { r.g.push(GW[w]); continue; }
    if (w === 'fiction' && words[i - 1] === 'science') continue;
    if (CW[w]) { r.c = CW[w]; continue; }
    const s = SERVICES.find((s) => s.name.toLowerCase().replace(/[^a-z]/g, '') === w.replace(/[^a-z]/g, '') || s.id === w);
    if (s) { r.sid = s.id; continue; }
    if (['on', 'from', 'the', 'with', 'a', 'an', 'in', 'and', 'good', 'best', 'top', 'great', 'some', 'old', 'new', 'about'].includes(w)) continue;
    r.rest.push(w);
  }
  r.smart = !!(r.g.length || r.c || r.from || r.sid || (r.kind && !r.rest.length));
  return r;
}
function searchKeys(q) {
  const k = 'abcdefghijklmnopqrstuvwxyz0123456789'.split('').map((ch, i) => `<a href="#" class="key" data-key="${ch}"${!q && i === 0 ? ' data-first' : ''}>${ch}</a>`).join('');
  return `<div class="kbw"><div class="kb">${k}<a href="#" class="key wide" data-key="space">space</a><a href="#" class="key wide" data-key="del">delete</a><a href="#" class="key wide" data-key="clear">clear</a></div><div class="kb-out">`;
}

async function ytSearch(env, q) {
  q = String(q || '').trim().slice(0, 120);
  if (!q) return [];
  const key = 'yts:' + q.toLowerCase();
  try { const hit = await env.UI.get(key, 'json'); if (hit) return hit; } catch (e) {}
  const out = [];
  try {
    const r = await fetch('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), { headers: { 'accept-language': 'en-US,en', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' } });
    const h = await r.text();
    const mark = 'var ytInitialData = ';
    const a = h.indexOf(mark);
    if (a >= 0) {
      const e = h.indexOf(';</script>', a);
      const d = JSON.parse(h.slice(a + mark.length, e));
      const seen = new Set();
      const walk = (o, dp) => {
        if (!o || typeof o !== 'object' || dp > 40 || out.length >= 20) return;
        const v = o.videoRenderer;
        if (v && v.videoId) {
          const len = v.lengthText && v.lengthText.simpleText;
          if (len && !seen.has(v.videoId)) { seen.add(v.videoId); out.push({ vid: v.videoId, t: ((v.title && v.title.runs) || []).map((x) => x.text).join(''), ch: ((v.ownerText && v.ownerText.runs) || []).map((x) => x.text).join(''), len }); }
          return;
        }
        for (const k in o) walk(o[k], dp + 1);
      };
      walk(d, 0);
    }
  } catch (e) {}
  if (out.length) { try { await env.UI.put(key, JSON.stringify(out), { expirationTtl: 3600 }); } catch (e) {} }
  return out;
}
const ytOk = (vid) => /^[A-Za-z0-9_-]{11}$/.test(String(vid || ''));
const ytTid = (vid) => { let h = 0; for (const ch of 'v' + vid) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
async function ytList(env) {
  return ((await env.DB.prepare("SELECT tid, title, extra FROM items WHERE list='ytl' ORDER BY at DESC LIMIT 40").all().catch(() => ({}))).results || []).map((r) => ({ ...xj(r.extra), t: r.title })).filter((x) => ytOk(x.vid));
}
// A YouTube tile: OK opens a small pop-up with Play and "Add to My YouTube list".
function ytTile(c, v, inList, sub) {
  return '<a class="tile wide" href="#" data-yt="' + esc(v.vid) + '" data-ytt="' + esc(v.t) + '" data-ytc="' + esc(v.ch || '') + '" data-ytl="' + esc(v.len || '') + '" data-yto="' + (inList ? 1 : 0) + '"><span class="pic"><img class="im" loading="lazy" src="https://i.ytimg.com/vi/' + esc(v.vid) + '/hqdefault.jpg" alt="">' + (v.len ? '<i class="else">' + esc(v.len) + '</i>' : '') + '</span><span class="cap">' + esc(v.t) + '</span><span class="sub">' + esc(sub == null ? (v.ch || '') : sub) + '</span></a>';
}
// The next part of a series watched on YouTube ("... afsnit 2" → "... afsnit 3"), found by its name and number, whoever uploaded it.
async function ytNext(env, last) {
  if (!last || !last.title) return null;
  const m = String(last.title).match(/^(.*?)[\s,.:\-–]*\b(afsnit|episode|ep|del|part)\.?\s*(\d{1,3})\b/i);
  if (!m || !m[1].trim()) return null;
  const name = m[1].trim(), word = m[2], n = +m[3] + 1;
  const res = await ytSearch(env, name + ' ' + word + ' ' + n).catch(() => []);
  const norm = (x) => String(x || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9æøå ]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = norm(name).split(' ').filter((w) => w.length > 1);
  return res.find((v) => { const t = norm(v.t); const mm = t.match(/\b(afsnit|episode|ep|del|part)\s*(\d{1,3})\b/); return mm && +mm[2] === n && words.every((w) => t.indexOf(w) >= 0); }) || null;
}

const AIQ_SYS = 'You are a film and TV expert helping a couple find something to watch. The request is spoken and may ramble. Reply with ONLY one JSON object. ' +
  '"matches": up to 10 real, specific films or shows that best fit the request, best first, as objects {"title": exact English title, "year": release year, "kind": "movie" or "tv"}. Use your own knowledge. Every person, plot detail and condition they mention must be true for each match. Prefer a few correct matches over many loose ones. If they want something similar to a film, list similar titles, not that film. ' +
  '"title": only if they ask for one specific film or show by name. ' +
  '"like_title": a film or show they want something similar to. ' +
  'Include the following keys only if the person clearly asked for them; never guess or pad: ' +
  '"kind": "movie" or "tv". ' +
  '"genres": up to 2 from [comedy, drama, crime, thriller, horror, romance, scifi, fantasy, action, adventure, documentary, family, animation, mystery, war, western, history, music]. ' +
  '"not_genres": genres they do NOT want. ' +
  '"people": actor or director names they named. ' +
  '"keywords": up to 2 story topics or character types they named (e.g. heist, hitman, christmas, courtroom, detective). ' +
  '"from", "to": year range. ' +
  '"country": two-letter country code(s) joined with |. ' +
  '"service": exactly one of netflix, hulu, prime, max, disney, apple, paramount, peacock. ' +
  '"max_minutes": number. ' +
  '"sort": "rating" or "new". ' +
  '"min_rating": a number on a 10-point scale if they ask for a minimum rating ("rated 7+" = 7, "highly rated" = 7.5). ' +
  '"gems": true if they want hidden gems (excellent but little-known titles). ' +
  'Always include "label": a short plain-English summary of what they want, max 8 words. ' +
  'True-crime documentary series (Snapped, Forensic Files, Killer Siblings, American Monster and the like) are documentaries, never reality TV. Never suggest reality TV (dating, competition, makeover, docusoap, "real housewives", lockup or police ride-along shows) unless they ask for reality TV. ' +
  'Never suggest Marvel superhero films or shows (the Marvel universe) unless they name one. ' +
  'The request may be in any language.';
async function aiAsk(env, q, opt) {
  opt = opt || {};
  const force = opt.force || env.__forceAI, long = force;
  const words = q.trim().split(/\s+/).length;
  if (!env.AI || (words < 4 && !force)) return null;
  const key = opt.key || env.__bubKey || 'aiq:v4:' + q.toLowerCase().trim().slice(0, 300);
  const hit = await env.UI.get(key, 'json').catch(() => null);
  if (hit) return hit;
  const run = env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', { messages: [{ role: 'system', content: AIQ_SYS }, { role: 'user', content: 'Today is ' + new Date().toISOString().slice(0, 10) + '. Request: ' + q }], max_tokens: long ? 1000 : 700, temperature: 0 }).catch(() => null);
  const r = await Promise.race([run, new Promise((res) => setTimeout(() => res(null), long ? 25000 : 9000))]);
  if (!r) return null;
  let a = r.response;
  if (typeof a === 'string') { const m = a.match(/\{[\s\S]*\}/); if (!m) return null; try { a = JSON.parse(m[0]); } catch (e) { return null; } }
  if (!a || typeof a !== 'object') return null;
  await env.UI.put(key, JSON.stringify(a), { expirationTtl: 604800 }).catch(() => {});
  return a;
}
async function aiSearch(c, q) {
  const env = c.env;
  const q0 = env.__bubLabel || q;
  const a = await aiAsk(env, q);
  if (!a) return null;
  const arr = (v) => (Array.isArray(v) ? v : v ? [v] : []).map((x) => String(x).toLowerCase().trim()).filter(Boolean);
  const title = a.title ? String(a.title).trim() : '';
  const like = a.like_title ? String(a.like_title).trim() : '';
  const yr = (v) => { const n = parseInt(v, 10); return n > 1900 && n < 2100 ? n : null; };
  const g0 = arr(a.genres).map((x) => GW[x.replace(/[^a-z]/g, '')]).filter(Boolean).slice(0, 2);
  const g = g0.length ? g0 : env.__bubG ? env.__bubG.map((x) => GW[x]).filter(Boolean) : parse(q0).g.slice(0, 2); // the AI sometimes leaves out the kind of film the words plainly say ("IMDb 8+ sci-fi")
  const ng = arr(a.not_genres).map((x) => GW[x.replace(/[^a-z]/g, '')]).filter(Boolean);
  const peopleRaw = (Array.isArray(a.people) ? a.people : a.people ? [a.people] : []).map((x) => String(x).trim()).filter(Boolean).slice(0, 3);
  const kw = arr(a.keywords).slice(0, 2);
  const from = yr(a.from), to = yr(a.to) || (from ? new Date().getFullYear() : null);
  const ctry = a.country ? String(a.country).toUpperCase().replace(/[^A-Z|]/g, '') : '';
  const sv = a.service && !/[|,]/.test(String(a.service)) ? parse(String(a.service)).sid : null;
  const mins = parseInt(a.max_minutes, 10) > 20 ? parseInt(a.max_minutes, 10) : null;
  const label = a.label ? String(a.label).slice(0, 80) : '';
  const mt = (Array.isArray(a.matches) ? a.matches : []).filter((m) => m && m.title).slice(0, 10);
  if (title && !mt.length) return { title: title };
  const lookups = await Promise.all([
    Promise.all(peopleRaw.map((n) => tmdb(env, '/search/person', { query: n }).then((d) => ((d.results || [])[0] || {}).id).catch(() => null))),
    Promise.all(kw.map((k) => tmdb(env, '/search/keyword', { query: k }).then((d) => ((d.results || [])[0] || {}).id).catch(() => null))),
  ]);
  const cast = lookups[0].filter(Boolean), kws = lookups[1].filter(Boolean);
  if (env.__bubKw) for (const id of await kwIds(env, env.__bubKw).catch(() => [])) if (kws.indexOf(id) < 0) kws.push(id);
  const qm = q0.match(/(\d(?:\.\d)?)\s*\+/);
  const minR0 = parseFloat(a.min_rating) > 0 ? parseFloat(a.min_rating) : (qm && /imdb|rat/i.test(q0) ? parseFloat(qm[1]) : (/highly rated/i.test(q0) ? 7.5 : 0));
  const minR = env.__bubKey ? Math.max(minR0, 6.8) : minR0; // a bubble only shows good titles (IMDb 6.8 and up)
  const gems = a.gems === true || /hidden gems?/i.test(q0);
  const wantDoc = g.some((x) => x[0] === 99) || /documentar|true[ -]?crime/i.test(q0);
  const realOk = env.NOREAL === false || /\breality\b/i.test(q0) || !!title;
  // 1) best matches: the AI's own picks, looked up and checked
  const found = await Promise.all(mt.map(async (m) => {
    const k = m.kind === 'tv' ? 'tv' : m.kind === 'movie' ? 'movie' : a.kind === 'tv' ? 'tv' : 'movie';
    const y = yr(m.year), yk = k === 'movie' ? 'primary_release_year' : 'first_air_date_year';
    const qp = { query: String(m.title), include_adult: 'false', language: 'en-US' };
    if (y) qp[yk] = y;
    let d = await tmdb(env, '/search/' + k, qp).catch(() => null);
    let x = d && (d.results || [])[0];
    if (!x && y) { delete qp[yk]; d = await tmdb(env, '/search/' + k, qp).catch(() => null); x = d && (d.results || [])[0]; }
    if (!x || !x.poster_path) return null;
    if (!realOk && (x.genre_ids || []).includes(10764)) return null;
    if (minR && (x.vote_average || 0) < minR - 0.8) return null;
    if (!ctry && !okOrigin(x, env)) return null;
    if (wantDoc && !(x.genre_ids || []).includes(99)) return null;
    if (cast.length) {
      const cr = await tmdb(env, '/' + k + '/' + x.id + (k === 'tv' ? '/aggregate_credits' : '/credits')).catch(() => null);
      const ids = new Set(((cr && cr.cast) || []).concat((cr && cr.crew) || []).map((p) => p.id));
      if (!cast.some((id) => ids.has(id))) return null;
    }
    return { ...x, kind: k };
  }));
  const seen = new Set();
  const best = found.filter((x) => x && !seen.has(x.kind + x.id) && seen.add(x.kind + x.id));
  await addImdb(env, best, 10).catch(() => {});
  if (minR) for (let i = best.length - 1; i >= 0; i--) if (best[i].imdb && parseFloat(best[i].imdb) < minR) best.splice(i, 1);
  const bw = await Promise.all(best.map((x) => whereIs(env, x.kind, x.id)));
  const bMine = [], bOther = [];
  best.forEach((x, i) => { if (bw[i].mine.length) bMine.push({ ...x, svc: bw[i].mine[0] }); else bOther.push(x); });
  const parts = [];
  const bHtml = bMine.map((x) => tile(c, x, 'poster', { keep: 1 })).join('') + (title ? bOther.map((x) => tile(c, x, 'poster', { keep: 1 })).join('') : '');
  if (bHtml && (env.__pg || 1) === 1) parts.push('<section class="row"><div class="rh"><h2>Best matches</h2></div><div class="grid">' + bHtml + '</div></section>');
  if (like) {
    const d = await tmdb(env, '/search/multi', { query: like, include_adult: 'false', language: 'en-US' }).catch(() => ({ results: [] }));
    const t = (d.results || []).find((x) => x.media_type === 'movie' || x.media_type === 'tv');
    if (t) {
      const rr = await tmdb(env, '/' + t.media_type + '/' + t.id + '/recommendations', { language: 'en-US' }).catch(() => ({ results: [] }));
      const recs = (rr.results || []).filter((x) => x.poster_path && !seen.has((x.media_type || t.media_type) + x.id) && okOrigin({ ...x, media_type: x.media_type || t.media_type }, env)).slice(0, 16).map((x) => ({ ...x, kind: x.media_type || t.media_type }));
      const ws = await Promise.all(recs.map((x) => whereIs(env, x.kind, x.id)));
      const mine = recs.map((x, i) => (ws[i].mine.length ? { ...x, svc: ws[i].mine[0] } : null)).filter(Boolean);
      mine.forEach((x) => seen.add(x.kind + x.id));
      if (mine.length) parts.push('<section class="row"><div class="rh"><h2>Like ' + esc(nameOf(t)) + ', on your services</h2></div><div class="grid">' + mine.map((x) => tile(c, x, 'poster', { keep: 1 })).join('') + '</div></section>');
    }
  }
  // 3) more from the filters (strict on people, softer on the rest)
  const loose = !(g.length || cast.length || kws.length || mins);
  const rateOnly0 = !!minR && !env.__bubKey && q0.replace(/imdb|rated|ratings?|highly|over|above|and up|\d+(\.\d)?\s*\+?|\b(movies?|films?|shows?|series|tv|all|everything|anything)\b/gi, '').trim() === '';
  const real = rateOnly0 || !env.__noMore && (g.length || ng.length || cast.length || kws.length || from || ctry || sv || mins || gems || (minR && !env.__bubKey)) && !(loose && best.length >= 3 && !gems && !(minR && !env.__bubKey));
  const bk = best.length ? (best.filter((x) => x.kind === 'tv').length * 2 > best.length ? 'tv' : best.filter((x) => x.kind === 'movie').length * 2 > best.length ? 'movie' : null) : null;
  let kinds = a.kind === 'movie' || a.kind === 'tv' ? [a.kind] : bk ? [bk] : ['movie', 'tv'];
  if (cast.length && a.kind !== 'tv') kinds = ['movie'];
  const rateOnly = !!minR && !env.__bubKey && q0.replace(/imdb|rated|ratings?|highly|over|above|and up|\d+(\.\d)?\s*\+?|\b(movies?|films?|shows?|series|tv|all|everything|anything)\b/gi, '').trim() === '';
  const pg0 = Math.max(1, env.__pg || 1);
  if (rateOnly) { const pk = parse(q0).kind; kinds = pk ? [pk] : ['movie', 'tv']; }
  const pagesK = rateOnly ? [1, 2, 3, 4, 5].map((i) => (pg0 - 1) * 5 + i) : [1, 2];
  const today = new Date().toISOString().slice(0, 10);
  const build = (k, lvl) => {
    const f = { 'vote_count.gte': ctry ? 10 : 40 };
    if (g.length && !(cast.length && lvl >= 1)) f.with_genres = g.map((x) => (k === 'movie' ? x[0] : x[1])).join(lvl < 1 ? ',' : '|');
    const wg = ng.map((x) => (k === 'movie' ? x[0] : x[1]));
    if (!g.some((x) => x[0] === 99)) wg.push(99);
    if (k === 'tv') FLUFF.forEach((x) => { if (!(x === 10764 && env.NOREAL === false)) wg.push(x); });
    if (wg.length) f.without_genres = Array.from(new Set(wg)).join(',');
    if (ctry) f.with_origin_country = ctry;
    if (from) { const d1 = from + '-01-01', d2 = (to || from) + '-12-31'; if (k === 'movie') { f['primary_release_date.gte'] = d1; f['primary_release_date.lte'] = d2; } else { f['first_air_date.gte'] = d1; f['first_air_date.lte'] = d2; } }
    if (lvl < 2 && kws.length) f.with_keywords = kws.join('|');
    if (lvl < 2 && mins && k === 'movie') f['with_runtime.lte'] = mins;
    if (cast.length && k === 'movie') f.with_cast = cast.join('|');
    const dk = k === 'movie' ? 'primary_release_date' : 'first_air_date';
    if (a.sort === 'rating') { f.sort_by = 'vote_average.desc'; f['vote_count.gte'] = ctry ? 50 : 300; }
    else if (a.sort === 'new') { f.sort_by = dk + '.desc'; if (!f[dk + '.lte']) f[dk + '.lte'] = today; }
    if (minR) { f['vote_average.gte'] = Math.max(0, minR - 0.3); f['vote_count.gte'] = Math.max(f['vote_count.gte'] || 0, 200); }
    if (gems) { f['vote_average.gte'] = Math.max(f['vote_average.gte'] || 0, 7.2); f['vote_count.gte'] = 60; f['vote_count.lte'] = 2500; f.sort_by = 'vote_average.desc'; }
    return f;
  };
  const lvls = [0];
  if (g.length > 1 || (g.length && cast.length)) lvls.push(1);
  if (kws.length || mins) lvls.push(2);
  const fetchK = async (k) => {
    let last = [];
    for (const lvl of lvls) {
      const f = build(k, lvl);
      const l = (await Promise.all(pagesK.map((p) => disco(env, k, f, sv, p, !!ctry))).then((x) => [].concat(...x))).filter((x) => !seen.has(x.kind + x.id));
      if (l.length >= 4) return l;
      if (l.length > last.length) last = l;
    }
    return last;
  };
  const lists = real ? await Promise.all(kinds.map(fetchK)) : [];
  const TG = await tasteGenres(env).catch(() => new Map());
  for (let i = 0; i < lists.length; i++) { lists[i] = tasteSort(TG, lists[i] || []); await addImdb(env, lists[i].slice(0, rateOnly ? 40 : 24), rateOnly ? 12 : 10).catch(() => {}); if (minR) lists[i] = lists[i].filter((x) => !x.imdb || parseFloat(x.imdb) >= minR); }
  const who = cast.length ? peopleRaw.join(' and ') : '';
  kinds.forEach((k, i) => {
    const l = lists[i] || [];
    if (!l.length) return;
    const h = who ? 'More ' + (k === 'movie' ? 'movies' : 'shows') + ' with ' + esc(who) + (sv ? ' on ' + esc(svc(sv).name) : ' on your services') : (best.length ? 'More ' + (k === 'movie' ? 'movies' : 'shows') : (k === 'movie' ? 'Movies' : 'Shows')) + ' on ' + (sv ? esc(svc(sv).name) : 'your services');
    parts.push('<section class="row"><div class="rh"><h2>' + h + '</h2></div><div class="grid">' + l.map((x) => tile(c, x, 'poster', { keep: 1 })).join('') + '</div></section>');
  });
  if (rateOnly && lists.some((l) => (l || []).length >= 60)) parts.push('<section class="row"><div class="chips sgw"><a class="chip txt" href="' + L(c, '/search?q=' + encodeURIComponent(q0) + '&p=' + (pg0 + 1)) + '">Show more</a></div></section>');
  if (!parts.length) return title ? { title: title } : null;
  const head = label ? '<p class="aiq">Looking for: ' + esc(label) + '</p>' : '';
  return { html: head + parts.join(''), yt: '' };
}


const GPAIR = { 878: 10765, 10765: 878, 28: 10759, 12: 10759, 10759: 28, 10752: 10768, 10768: 10752 };
async function tasteGenres(env) {
  if (env.__tg) return env.__tg;
  const S = env.S || {}, gm = new Map(), gw = new Map();
  try { for (const r of ((await env.DB.prepare('SELECT k,g FROM meta').all()).results || [])) gm.set(r.k, r.g ? String(r.g).split('.').map(Number) : []); } catch (e) {}
  const tal = (keys, w) => { for (const k of keys) for (const g of gm.get(k) || []) gw.set(g, (gw.get(g) || 0) + w); };
  for (const w of Object.keys(S.loved || {})) tal(S.loved[w].keys(), S.u && w !== S.u && w !== 'tv' ? 1 : 3);
  if (S.our) tal(S.our.keys(), 2);
  if (S.together) tal(S.together.keys(), 2);
  if (S.played) tal(S.played.keys(), 1);
  if (env.OWNSET) tal(env.OWNSET.keys(), 3);
  if (S.never) tal(S.never.keys(), -2);
  for (const w of Object.keys(S.nope || {})) tal(S.nope[w].keys(), -2);
  let top = Math.max(1, ...gw.values());
  for (const g of likesOf(S.u)) gw.set(g, Math.max(gw.get(g) || 0, top * 1.1));
  for (const g of avoidsOf(S.u)) gw.set(g, S.u ? -top * 0.6 : Math.min(gw.get(g) || 0, 0));
  top = Math.max(1, ...gw.values());
  const n = new Map();
  for (const [g, v] of gw) n.set(g, v / top);
  env.__tg = n;
  return n;
}
function fitG(tg, gs) {
  if (!gs || !gs.length) return 0;
  let t = 0;
  for (const g of gs) t += Math.max(tg.get(g) || 0, tg.get(GPAIR[g]) || 0);
  return t / gs.length;
}
function tasteSort(tg, list) {
  return list.map((x, i) => [x, fitG(tg, x.genre_ids || []) * 3 + (x.vote_average || 0) / 2 - i * 0.02]).sort((p, q) => q[1] - p[1]).map((e) => e[0]);
}
async function tasteOrder(env, kind, defs) {
  const tg = await tasteGenres(env).catch(() => new Map());
  const gsOf = (d) => (d[2] && d[2].g) || String((d[1]() || {}).with_genres || '').split(/[,|]/).filter(Boolean).map(Number);
  const rest = defs.map((d, i) => [i, fitG(tg, gsOf(d))]).slice(3).sort((p, q) => q[1] - p[1]).map((e) => e[0]);
  return [0, 1, 2].filter((i) => i < defs.length).concat(rest);
}
// Story topics (keywords) by name, looked up once on TMDB and remembered in D1 links kw:<name>.
async function kwIds(env, names) {
  const out = [];
  for (const n of names) {
    const key = 'kw:' + n;
    const row = await env.DB.prepare('SELECT v FROM links WHERE k=?1').bind(key).first().catch(() => null);
    let v = row ? row.v : null;
    if (v === null) {
      const d = await tmdb(env, '/search/keyword', { query: n }).catch(() => null);
      const res = (d && d.results) || [];
      const hit = res.find((x) => String(x.name || '').toLowerCase() === n.toLowerCase()) || res[0];
      v = hit ? String(hit.id) : '';
      await env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind(key, v, Date.now()).run().catch(() => {});
    }
    if (v) out.push(v);
  }
  return out;
}
async function rowQuery(env, def) {
  const q = def[1]();
  const o = def[2];
  if (o && o.kw) { const ids = await kwIds(env, o.kw); if (!ids.length) return null; q.with_keywords = ids.join('|'); }
  return q;
}
// IMDb ratings for search results ("IMDb 7.8" under the poster). Remembered in D1 links ir:<kind>:<id> for 3 days;
// at most "fetch" new ones per search, so a search stays quick. The rest fill in on later searches.
async function addImdb(env, list, fetchMax) {
  const xs = (list || []).filter((x) => x && x.id && x.kind);
  if (!xs.length) return;
  if (!env.OMDB_KEY) { for (const x of xs) if ((x.vote_count || 0) >= 20 && x.vote_average) x.imdb = Number(x.vote_average).toFixed(1); return; }
  const keys = xs.map((x) => 'ir:' + x.kind + ':' + x.id);
  const have = new Map();
  try {
    const q = 'SELECT k,v,at FROM links WHERE k IN (' + keys.map((_, i) => '?' + (i + 1)).join(',') + ')';
    for (const r of ((await env.DB.prepare(q).bind(...keys).all()).results || [])) if (Date.now() - r.at < 3 * 864e5) have.set(r.k, r.v);
  } catch (e) {}
  const miss = [];
  xs.forEach((x, i) => { const v = have.get(keys[i]); if (v !== undefined) { if (v) x.imdb = v; } else miss.push([x, keys[i]]); });
  await Promise.all(miss.slice(0, fetchMax).map(async ([x, key]) => {
    const ex = await tmdb(env, '/' + x.kind + '/' + x.id + '/external_ids').catch(() => null);
    const tt = (ex && ex.imdb_id) || '';
    const im = tt ? await imdbRating(env, tt).catch(() => null) : null;
    const v = im && im.r ? Number(im.r).toFixed(1) : '';
    if (v) x.imdb = v;
    if (ex) await env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind(key, v, Date.now()).run().catch(() => {});
  }));
}
const EXTRA_BUBBLES = ['Heist movies', 'Suspense thrillers', 'Crime dramas', 'Classic dramas and comedies'];
const BUBBLES = ['Sci-fi movies', 'Sci-fi shows', 'Mind-bending sci-fi', 'Space and astronauts', 'AI and robots', 'Sci-fi classics', 'Rated 8+ sci-fi', 'British crime series', 'True crime documentaries', 'Period dramas', 'Hidden gems', 'New this month', 'Films under 100 minutes', 'Miniseries'];
async function searchBubbles(env) {
  let rows = [];
  try { rows = (await env.DB.prepare("SELECT k,v FROM links WHERE k LIKE 'bt:%' OR k LIKE 'sq:%'").all()).results || []; } catch (e) {}
  const taps = new Map(), asked = new Map();
  for (const r of rows) { const n = parseInt(r.v, 10) || 0; if (r.k.indexOf('bt:') === 0) taps.set(r.k.slice(3), n); else asked.set(r.k.slice(3), n); }
  const base = BUBBLES.map((x, i) => [x, i]).sort((p, q) => (taps.get(q[0].toLowerCase()) || 0) - (taps.get(p[0].toLowerCase()) || 0) || p[1] - q[1]).map((e) => e[0]);
  const have = new Set(base.map((x) => x.toLowerCase()));
  const learned = [...asked.entries()].filter((e) => e[1] >= 3 && !have.has(e[0]) && e[0].split(' ').length >= 2 && e[0].length <= 40).sort((p, q) => q[1] - p[1]).slice(0, 4).map((e) => e[0].charAt(0).toUpperCase() + e[0].slice(1));
  const sci = !avoidsSci((env.S || {}).u);
  return learned.concat(sci ? base.concat(EXTRA_BUBBLES) : EXTRA_BUBBLES.concat(base.filter((x) => !/sci-fi|space and|ai and robots/i.test(x))));
}
// What a bubble means, spelled out for the AI (short words alone gave thin answers), and whether the extra rows below make sense.
const BUBBLE_Q = {
  'ai and robots': { q: 'Films and shows about artificial intelligence and robots', more: true, kw: ['artificial intelligence', 'robot', 'android'], g: ['scifi'] },
  'space and astronauts': { q: 'Films and shows about space travel and astronauts', more: true, kw: ['space', 'astronaut', 'space travel'], g: ['scifi'] },
  'sci-fi classics': { q: 'Classic science fiction films and shows made before 1995', more: true },
  'heist movies': { q: 'Clever, well-made heist and caper films and shows (Ocean\'s Eleven, Heat, Inside Man, The Italian Job and the like)', more: true, kw: ['heist'], g: ['crime'] },
  'suspense thrillers': { q: 'Gripping suspense thrillers with tension and twists', more: true, g: ['thriller', 'mystery'] },
  'crime dramas': { q: 'Strong crime dramas, films and series', more: true, g: ['crime', 'drama'] },
  'classic dramas and comedies': { q: 'Classic American dramas and comedies from before 1995, like Tootsie, Kramer vs. Kramer and Driving Miss Daisy', more: false },
  'period dramas': { q: 'Period drama series and films set in the past, in English, like Downton Abbey, The Gilded Age, Poldark and Call the Midwife', more: false },
  'miniseries': { q: 'Acclaimed English-language miniseries and limited series', more: false },
  'hidden gems': { q: 'Hidden gems: excellent but little-known English-language films and shows', more: false },
  'new this month': { q: 'Well-reviewed English-language films and shows released in the last 30 days', more: true },
  'films under 100 minutes': { q: 'Excellent English-language films under 100 minutes long', more: true },
};
function tasteLine(env) {
  const S = env.S || {}, names = [];
  for (const w of Object.keys(S.loved || {})) for (const r of S.loved[w].values()) if (r.title && names.indexOf(r.title) < 0) names.push(r.title);
  for (const x of env.OWN || []) { const n = nameOf(x); if (n && names.indexOf(n) < 0) names.push(n); }
  return names.slice(0, 15).join(', ');
}
function bubbleAsk(env, label) {
  const bq = BUBBLE_Q[label.toLowerCase()];
  const tl = tasteLine(env);
  return { q: (bq ? bq.q : label) + '. List 10 matches; each match only title, year and kind, nothing else.' + (tl ? ' They especially love: ' + tl + '.' : ''), key: 'aiq:v4:b:' + label.toLowerCase() + ':' + new Date().toISOString().slice(0, 10) };
}
// Once a day, when the empty Search page opens, the bubbles' answers are fetched in the background, so a tap shows results quickly.
async function warmBubbles(env, labels) {
  const flag = 'aiq:warm:' + new Date().toISOString().slice(0, 10);
  if (await env.UI.get(flag).catch(() => null)) return;
  await env.UI.put(flag, '1', { expirationTtl: 172800 }).catch(() => {});
  // three at a time (more at once and the AI service turns requests away), stopping after 25 seconds
  const todo = labels.slice(0, 19), end = Date.now() + 25000;
  const worker = async () => { while (todo.length && Date.now() < end) { const l = todo.shift(); const a = bubbleAsk(env, l); if (await env.UI.get(a.key).catch(() => null)) continue; await aiAsk(env, a.q, { force: true, key: a.key }).catch(() => null); } };
  await Promise.all([worker(), worker(), worker()]);
}
function hidLast(html) {
  const hidden = [];
  let out = String(html).replace(/(<div class="grid[^"]*">)([\s\S]*?)(<\/div><\/section>)/g, (all, open, body, close) => {
    const parts = body.split('<a class="tile ');
    const head = parts.shift();
    const tiles = parts.map((p) => '<a class="tile ' + p);
    const shown = tiles.filter((t) => t.indexOf(' data-h="') < 0);
    tiles.forEach((t) => { if (t.indexOf(' data-h="') >= 0) hidden.push(t); });
    return shown.length ? open + head + shown.join('') + close : '';
  });
  if (!hidden.length) return out;
  const lg = out.lastIndexOf('<div class="grid');
  const end = lg >= 0 ? out.indexOf('</div></section>', lg) : -1;
  if (end >= 0) return out.slice(0, end) + hidden.join('') + out.slice(end);
  return out + '<section class="row"><div class="grid">' + hidden.join('') + '</div></section>';
}
async function countSearch(env, q, tapped) {
  const key = (tapped ? 'bt:' : 'sq:') + q.toLowerCase().trim().slice(0, 60);
  await env.DB.prepare("INSERT INTO links (k,v,at) VALUES (?1,'1',?2) ON CONFLICT(k) DO UPDATE SET v = CAST(CAST(v AS INTEGER) + 1 AS TEXT), at = ?2").bind(key, Date.now()).run().catch(() => {});
}
async function searchRescue(c, q) {
  if (String(q || '').trim().length < 4) return '';
  c.env.__forceAI = true;
  const r = await aiSearch(c, q).catch(() => null);
  return (r && r.html) || '';
}
async function pageSearch(c, q, url) {
  const env = c.env;
  const tapped = !!(url && url.searchParams.get('b') === '1') || (!!q && BUBBLES.concat(EXTRA_BUBBLES).some((x) => x.toLowerCase() === q.toLowerCase()));
  const sugg = await searchBubbles(env);
  if (q) { await countSearch(env, q, tapped); env.__forceAI = tapped || /imdb|gems?\b|highly rated|\d(\.\d)?\s*\+/i.test(q); }
  const bq = tapped ? BUBBLE_Q[q.toLowerCase()] : null;
  if (bq && !bq.more) env.__noMore = true;
  env.__pg = parseInt((url && url.searchParams.get('p')) || '1', 10) || 1;
  const ba = q && tapped ? bubbleAsk(env, q) : null;
  if (ba) { env.__bubKey = ba.key; env.__bubLabel = q; if (bq && bq.kw) env.__bubKw = bq.kw; if (bq && bq.g) env.__bubG = bq.g; }
  const aq = ba ? ba.q : q;
  if (!q && c.ctx) c.ctx.waitUntil(warmBubbles(env, sugg).catch(() => {}));
  let res = '';
  const aiR = q ? await aiSearch(c, aq).catch(() => null) : null;
  const ytP = null;
  if (q && aiR && aiR.html) {
    const parts = [aiR.html];
    res = parts.join('');
  } else if (q) {
    let qq = (aiR && aiR.title) || q;
    const parts = [];
    const FILLW = ['movie', 'movies', 'film', 'films', 'franchise', 'series', 'saga', 'collection', 'trilogy', 'all', 'the', 'every', 'complete'];
    const qWords = String(qq).toLowerCase().split(' ').filter(Boolean), coreW = qWords.filter((w) => !FILLW.includes(w));
    const franq = !aiR && coreW.length > 0 && coreW.length < qWords.length && qWords.some((w) => ['movie', 'movies', 'film', 'films', 'franchise', 'saga', 'collection', 'trilogy'].includes(w));
    let franDone = false;
    if (franq) {
      const core = coreW.join(' '), nq0 = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const cs = await tmdb(env, '/search/collection', { query: core, language: 'en-US' }).catch(() => ({ results: [] }));
      const hits0 = (cs.results || []).filter((x) => nq0(x.name).indexOf(nq0(core)) >= 0);
      const cbase = (x) => nq0(String(x.name || '').replace(/ *Collection$/i, '')).replace(/^the /, '');
      const exact = hits0.filter((x) => cbase(x) === nq0(core).replace(/^the /, '')); // "alien" = the Alien Collection, not Alien Sharks
      const hits = (exact.length ? exact : hits0).slice(0, 2);
      for (const h of hits) {
        const cd = await tmdb(env, '/collection/' + h.id, { language: 'en-US' }).catch(() => null);
        let ps = ((cd && cd.parts) || []).filter((x) => x.poster_path && x.release_date && x.release_date <= addDays(0) && !isMarvel({ ...x, kind: 'movie' }, env)).sort((a, b) => (a.release_date < b.release_date ? -1 : 1)).map((x) => ({ ...x, kind: 'movie' }));
        if (!ps.length) continue;
        const cname = String((cd && cd.name) || h.name).replace(/ *Collection$/i, '');
        // Films named "<franchise>: something" that TMDB left out of the collection (Alien: Covenant, Alien: Romulus).
        const sm = await tmdb(env, '/search/movie', { query: cname, include_adult: 'false', language: 'en-US' }).catch(() => ({ results: [] }));
        const have = new Set(ps.map((x) => x.id));
        for (const x of sm.results || []) if (x.poster_path && x.release_date && x.release_date <= addDays(0) && (x.vote_count || 0) >= 150 && !have.has(x.id) && String(x.title || '').toLowerCase().indexOf(cname.toLowerCase() + ':') === 0) { have.add(x.id); ps.push({ ...x, kind: 'movie' }); }
        ps = ps.sort((a, b) => (a.release_date < b.release_date ? -1 : 1)).slice(0, 14);
        await Promise.race([Promise.all(ps.map((x) => jwFresh(env, 'movie', x.id, x.title).catch(() => null))), new Promise((res) => setTimeout(res, 3000))]).catch(() => null); // the franchise list must show the right services
        const pw = await Promise.all(ps.map((x) => whereIs(env, 'movie', x.id).catch(() => ({ mine: [] }))));
        parts.push('<section class="row"><div class="rh"><h2>' + esc(cname) + ' films, in order</h2></div><div class="grid">' + ps.map((x, i) => tile(c, pw[i].mine.length ? { ...x, svc: pw[i].mine[0] } : x, 'poster', { keep: 1 })).join('') + '</div></section>');
        franDone = true;
      }
      if (!franDone) qq = core;
    }
    const p = parse(qq);
    if (p.smart) {
      const kinds = p.kind ? [p.kind] : ['movie', 'tv'];
      const lists = await Promise.all(kinds.map((k) => {
        const f = { 'vote_count.gte': p.c ? 10 : 60 };
        if (p.g.length) f.with_genres = p.g.map((g) => (k === 'movie' ? g[0] : g[1])).join(',');
        if (p.c) f.with_origin_country = p.c;
        if (p.from) { if (k === 'movie') { f['primary_release_date.gte'] = p.from + '-01-01'; f['primary_release_date.lte'] = p.to + '-12-31'; } else { f['first_air_date.gte'] = p.from + '-01-01'; f['first_air_date.lte'] = p.to + '-12-31'; } }
        return Promise.all([disco(env, k, f, p.sid, 1, !!p.c), disco(env, k, f, p.sid, 2, !!p.c)]).then((a) => a[0].concat(a[1]));
      }));
      kinds.forEach((k, i) => { if (lists[i].length) parts.push(`<section class="row"><div class="rh"><h2>${k === 'movie' ? 'Movies' : 'Shows'} on ${p.sid ? esc(svc(p.sid).name) : 'your services'}</h2></div><div class="grid">${lists[i].map((x) => tile(c, x, 'poster', { keep: 1 })).join('')}</div></section>`); });
    }
    if (!franDone && (!p.smart || p.rest.length)) {
      let d = await tmdb(env, '/search/multi', { query: p.smart ? p.rest.join(' ') : qq, include_adult: 'false', language: 'en-US' }).catch(() => ({ results: [] }));
      let strongQ = null, overlapQ = null;
      {
        const NUMW = { two: '2', ii: '2', three: '3', iii: '3', four: '4', iv: '4', five: '5', six: '6', vi: '6', seven: '7', vii: '7', eight: '8', viii: '8' };
        const toks = (x) => String(x || '').toLowerCase().split('²').join(' 2').split('³').join(' 3').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter((w) => w && w !== 'part' && w !== 'the' && w !== 'a' && w !== 'of').map((w) => NUMW[w] || w);
        const qt = toks(p.smart ? p.rest.join(' ') : qq);
        const strong = (x) => { if (!(x.media_type === 'movie' || x.media_type === 'tv') || !(x.poster_path || x.backdrop_path)) return false; const tt = toks(nameOf(x)); return qt.length > 0 && qt.every((w) => tt.includes(w)); };
        strongQ = strong;
        overlapQ = (x) => { const tt = toks(nameOf(x)); return qt.some((w) => !/^[0-9]+$/.test(w) && tt.includes(w)); };
        if (qt.some((w) => /^[0-9]+$/.test(w))) {
          const base = qt.filter((w) => !/^[0-9]+$/.test(w)).join(' ');
          if (base) {
            const d2 = await tmdb(env, '/search/multi', { query: base, include_adult: 'false', language: 'en-US' }).catch(() => ({ results: [] }));
            const seen = new Set(), both = [...(d.results || []), ...(d2.results || [])].filter((x) => { const kk = x.media_type + ':' + x.id; if (seen.has(kk)) return false; seen.add(kk); return true; });
            const st = both.filter(strong).sort((a, b) => (b.popularity || 0) - (a.popularity || 0)); // Alien³ before "ETs Among Us 3"
            d = { results: st.concat((d.results || []).filter((x) => !strong(x))) };
          }
        }
      }
      const all = (d.results || []).filter((x) => (x.media_type === 'movie' || (x.media_type === 'tv' && !franq)) && (x.poster_path || x.backdrop_path)).filter((x, i, arr) => !(strongQ && arr.some(strongQ)) || strongQ(x) || overlapQ(x)).slice(0, 24).map((x) => ({ ...x, kind: x.media_type }));
      const people = (d.results || []).filter((x) => x.media_type === 'person' && x.profile_path).slice(0, 8);
      const top = (d.results || [])[0];
      let star = null;
      if (top && top.media_type === 'person' && top.popularity > 3) {
        const pc = await tmdb(env, '/person/' + top.id + '/combined_credits').catch(() => ({ cast: [] }));
        const seen = new Set(all.map((x) => x.kind + x.id));
        const credits = (pc.cast || []).filter((x) => x.poster_path && (x.media_type === 'movie' || x.media_type === 'tv') && mainRole(x) && okOrigin(x, env) && !seen.has(x.media_type + x.id) && seen.add(x.media_type + x.id)).sort(byFame).slice(0, 24).map((x) => ({ ...x, kind: x.media_type }));
        all.splice(8);
        const cw = await Promise.all(credits.map((x) => whereIs(env, x.kind, x.id)));
        star = { name: top.name, mine: credits.map((x, i) => (cw[i].mine.length ? { ...x, svc: cw[i].mine[0] } : null)).filter(Boolean) };
      }
      const ws = await Promise.all(all.map((x) => whereIs(env, x.kind, x.id)));
      const mine = [], other = [];
      all.forEach((x, i) => { if (ws[i].mine.length) mine.push({ ...x, svc: ws[i].mine[0] }); else other.push(x); });
      if (people.length) parts.push(`<section class="row"><div class="rh"><h2>People</h2></div><div class="grid ppl">${people.map((p) => `<a class="person" href="${L(c, '/person/' + p.id)}"><span class="av"><img loading="lazy" src="${IMG}w185${p.profile_path}" alt=""></span><span class="cap">${esc(p.name)}</span><span class="sub">${esc(p.known_for_department || '')}</span></a>`).join('')}</div></section>`);
      if (star && star.mine.length) parts.push(`<section class="row"><div class="rh"><h2>${esc(star.name)} on your services</h2></div><div class="grid">${star.mine.map((x) => tile(c, x, 'poster', { keep: 1 })).join('')}</div></section>`);
      const nqs = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const yr0 = new Date().getFullYear() - 1;
      const soonK = new Set();
      const soon = all.map((x, i) => ({ x, w: ws[i] })).filter((o) => !p.smart && !/making of|behind the scenes|featurette/i.test(nameOf(o.x)) && !o.w.mine.length && !(o.w.other || []).some((t) => !/rent|buy/i.test(String(t.type || ''))) && +String(o.x.release_date || o.x.first_air_date || '0').slice(0, 4) >= yr0 && (nqs(nameOf(o.x)).indexOf(nqs(qq)) >= 0 || (strongQ && strongQ(o.x)))).sort((a, b) => (b.x.popularity || 0) - (a.x.popularity || 0)).map((o) => { soonK.add(o.x.kind + ':' + o.x.id); return o.x; });
      if (soon.length) parts.push(`<section class="row"><div class="rh"><h2>Not streaming yet</h2></div><div class="grid">${soon.map((x) => tile(c, x, 'poster', { keep: 1 })).join('')}</div></section>`);
      if (mine.length) parts.push(`<section class="row"><div class="rh"><h2>${star ? 'Other titles' : 'On your services'}</h2></div><div class="grid">${mine.map((x) => tile(c, x, 'poster', { keep: 1 })).join('')}</div></section>`);
      const nq = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      const named = other.filter((x) => !p.smart && !/making of|behind the scenes|featurette/i.test(nameOf(x)) && !soonK.has(x.kind + ':' + x.id) && (nq(nameOf(x)).indexOf(nq(qq)) >= 0 || (strongQ && strongQ(x))));
      if (named.length) parts.push(`<section class="row"><div class="rh"><h2>Elsewhere</h2></div><div class="grid">${named.map((x) => tile(c, x, 'poster', { keep: 1 })).join('')}</div></section>`);
    }
    res = parts.join('') || (await searchRescue(c, q)) || `<p class="none pad">Nothing found for “${esc(q)}”.</p>`;
  }
  res = hidLast(res);
  const main = `<h1 class="ph">Search</h1><form class="sbox${q && !c.tv ? ' has' : ''}" action="${L(c, '/search')}" method="get">${ICON.search}<input name="q" value="${esc(q)}" placeholder="Title, actor, or plain words like “80s comedies”" autocomplete="off"${c.tv ? ' readonly' : q ? '' : ' data-first'}>${c.tv ? '' : '<a href="#" class="sx" data-sx aria-label="Clear search"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#4a4d57"/><path d="M8.5 8.5l7 7M15.5 8.5l-7 7" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg></a>'}</form>${c.tv ? searchKeys(q) : ''}${q && c.tv ? '' : `<div class="chips${q ? '' : ' sgw'}">${sugg.map((s) => `<a class="chip txt${q && s.toLowerCase() === q.toLowerCase() ? ' on' : ''}" href="${L(c, '/search?q=' + encodeURIComponent(s) + '&b=1')}">${esc(s)}</a>`).join('')}</div>`}<div class="rows sr">${res}</div>${q ? credit() : ''}${c.tv ? '</div></div>' : ''}`;
  return shell(c, q ? 'Search: ' + q : 'Search', main, { tab: 'search', pad: true });
}

function pageStart() {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Our Screen</title><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" href="/apple-touch-icon.png"><script>if(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent))location.replace('/m')</script><link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@500;600&display=swap" rel="stylesheet"><style>body{background:#0e0f13;color:#fff;font-family:Inter,sans-serif;padding:48px 24px;max-width:560px;margin:auto}h1{font-family:'DM Serif Display',serif;font-weight:400;font-size:48px}p{color:#b7b9c0;line-height:1.5;margin:10px 0 26px}a{display:block;background:#1a1c22;color:#fff;text-decoration:none;font-weight:600;font-size:19px;padding:20px;border-radius:16px;margin-bottom:12px}a small{display:block;color:#9a9ca3;font-weight:500;font-size:15px;margin-top:4px}</style></head><body><h1>Our Screen</h1><p>Your private TV home screen and phone remote.</p><a href="/m">On the phone<small>Home, Browse, News, Search</small></a><a href="/tv">On the TV<small>On a computer, move with the arrow keys and press Enter</small></a></body></html>`;
}


// ---------- step 2: the two of you ----------
// ---------- the people in the house (Settings > People) ----------
// Up to 4 profiles, kept in prefs 'people': [{ id: 'p1', name, color, likes: [TMDB genre ids], avoid: [genre ids] }].
// Each phone remembers whose it is (cookie os_u). The TV belongs to everyone.
const PROFILE_COLORS = ['#e5383b', '#3d7bd9', '#2fae6b', '#e0a526'];
const DEF_PEOPLE = [{ id: 'p1', name: 'Me', color: PROFILE_COLORS[0], likes: [], avoid: [] }];
let PROFILES = DEF_PEOPLE, PEOPLE = { p1: 'Me' }, PCOL = { p1: PROFILE_COLORS[0] };
function applyPeople(list) {
  const ok = (Array.isArray(list) ? list : []).filter((p) => p && /^p[1-4]$/.test(p.id) && String(p.name || '').trim()).slice(0, 4);
  PROFILES = ok.length ? ok.map((p, i) => ({ id: p.id, name: String(p.name).trim().slice(0, 20), color: p.color || PROFILE_COLORS[i], likes: (p.likes || []).map(Number).filter(Boolean), avoid: (p.avoid || []).map(Number).filter(Boolean) })) : DEF_PEOPLE;
  PEOPLE = {}; PCOL = {};
  for (const p of PROFILES) { PEOPLE[p.id] = p.name; PCOL[p.id] = p.color; }
}
const PAIRG = { 878: 10765, 10765: 878, 28: 10759, 12: 10759, 10759: 28, 10752: 10768, 10768: 10752 };
const withPairs = (gs) => [...new Set(gs.flatMap((g) => [g, PAIRG[g]]).filter(Boolean))];
const profileOf = (u) => PROFILES.find((p) => p.id === u) || null;
const likesOf = (u) => withPairs((profileOf(u) || {}).likes || []);
// A phone: that person's "no" genres. The TV (no person): any genre someone in the house said no to.
const avoidsOf = (u) => withPairs(u ? (profileOf(u) || {}).avoid || [] : PROFILES.flatMap((p) => p.avoid));
const avoidsSci = (u) => avoidsOf(u).some((g) => g === 878 || g === 10765);
const otherOf = () => null; // Watch together is switched off
const nm = (u) => PEOPLE[u] || (PROFILES.length > 1 ? 'Everyone' : PROFILES[0].name);
// prefs 'home' = { tz, lat, lon, place }. Read on every request and by the scheduled jobs.
let HOME = {};
async function loadHome(env) {
  const rs = ((await env.DB.prepare("SELECT k,v FROM prefs WHERE k IN ('people','home','channels')").all().catch(() => null)) || {}).results || [];
  const g = (k) => { const r = rs.find((x) => x.k === k); try { return r ? JSON.parse(r.v) : null; } catch (e) { return null; } };
  applyPeople(g('people'));
  applyChannels(g('channels') || {});
  HOME = g('home') || {};
  try { if (HOME.tz) { new Intl.DateTimeFormat('en-US', { timeZone: HOME.tz }); TZ = HOME.tz; } } catch (e) {}
  return { people: g('people'), home: HOME };
}
const aiPicksOn = (env) => !!(env.AI && env.S && env.S.prefs && env.S.prefs.aipicks === true);
const EXTRA_NEWS = [
  { id: 'livenow', name: 'LiveNOW from FOX', area: 'National', file: 'LiveNow_from_Fox_logo_(horizontal).svg' },
  { id: 'cbsla', name: 'CBS News Los Angeles', area: 'Local', city: 'Los Angeles', file: '' },
  { id: 'abc7', name: 'ABC7 Los Angeles', area: 'Local', city: 'Los Angeles', file: '' },
  { id: 'ktla', name: 'KTLA 5', area: 'Local', city: 'Los Angeles', file: 'KTLA_CW_2024.svg' },
  { id: 'nbcla', name: 'NBC4 Los Angeles', area: 'Local', city: 'Los Angeles', file: 'KNBC_2023.svg' },
  { id: 'fox11', name: 'FOX 11 Los Angeles', area: 'Local', city: 'Los Angeles', file: 'Fts-los-angeles-a.svg' },
  { id: 'bloomberg', name: 'Bloomberg Television', area: 'World', file: 'Bloomberg_Television_logo.svg' },
  { id: 'skynews', name: 'Sky News', area: 'World', file: 'Sky_News_2020.svg' },
  { id: 'dwnews', name: 'DW News', area: 'World', file: 'Deutsche_Welle_symbol_2012.svg' },
  { id: 'france24', name: 'France 24 English', area: 'World', file: 'France_24_logo_(2013).svg' },
  // Played inside Our Screen itself (see LIVE_PAGES).
  { id: 'dr', name: 'DR TV Avisen', area: 'World', sub: 'Denmark', file: 'DR_logo.svg' },
  { id: 'tv2nord', name: 'TV2 Nord', area: 'World', sub: 'Denmark', file: '' },
].map((n) => ({ ...n, img: n.file ? 'https://commons.wikimedia.org/wiki/Special:FilePath/' + n.file : '', contain: true }));
let CHSIG = '';
function applyChannels(ch) {
  ch = ch || {};
  const off = new Set(ch.off || []), offN = new Set(ch.offNews || []);
  SERVICES = BASE_SERVICES.filter((s) => !off.has(s.id)).concat((ch.add || []).filter((s) => !BASE_SERVICES.some((b) => b.id === s.id)));
  NEWS = BASE_NEWS.filter((n) => !offN.has(n.id)).concat(EXTRA_NEWS.filter((n) => (ch.addNews || []).includes(n.id)));
  const sig = SERVICES.map((s) => s.id).join();
  if (sig !== CHSIG) { CHSIG = sig; PROV.clear(); }
}
async function loadState(env, u) {
  const db = env.DB;
  const [it, ak, bl, pr] = await db.batch([
    db.prepare('SELECT * FROM items ORDER BY at DESC'),
    db.prepare("SELECT * FROM asks WHERE (to_u=?1 AND status='open') OR (from_u=?1 AND (status='open' OR seen=0)) ORDER BY at DESC").bind(u || '-'),
    db.prepare('SELECT pid,name,profile,credits FROM blocked ORDER BY at DESC'),
    db.prepare('SELECT k,v FROM prefs'),
  ]);
  const S = { u, our: new Map(), together: new Map(), waiting: new Map(), never: new Map(), played: new Map(), watched: new Map(), gone: new Map(), nope: {}, snooze: {}, asksIn: [], asksDone: [], asksOut: new Set(), loved: {}, blocked: bl.results || [], prefs: {} };
  for (const r of it.results || []) { if (r.list.startsWith('nope:') || r.list.startsWith('snooze:')) { const nl = r.list.split(':')[0], nw = r.list.split(':')[1]; (S[nl][nw] = S[nl][nw] || new Map()).set(r.kind + ':' + r.tid, r); continue; } if (r.list.startsWith('loved:')) { const w = r.list.slice(6); (S.loved[w] = S.loved[w] || new Map()).set(r.kind + ':' + r.tid, r); continue; } const m = S[r.list]; if (m) m.set(r.kind + ':' + r.tid, r); }
  for (const a of ak.results || []) {
    if (a.to_u === u && a.status === 'open') S.asksIn.push(a);
    else if (a.from_u === u && a.status === 'open') S.asksOut.add(a.kind + ':' + a.tid);
    else if (a.from_u === u) S.asksDone.push(a);
  }
  S.asksIn.reverse();
  S.arrived = new Map();
  for (const [k, r] of [...S.waiting]) { if (xj(r.extra).arrived) { S.arrived.set(k, r); S.waiting.delete(k); } }
  for (const p of pr.results || []) { try { S.prefs[p.k] = JSON.parse(p.v); } catch (e) {} }
  S.hide = new Set(S.never.keys());
  S.hideWhy = new Map();
  for (const k of S.never.keys()) S.hideWhy.set(k, 'never');
  const nowT = Date.now();
  for (const nl of ['nope', 'snooze']) for (const w of Object.keys(S[nl])) { if (u && w !== u && w !== 'tv') continue; for (const [k, r] of S[nl][w]) { let until = 0; try { until = JSON.parse(r.extra || '{}').until || 0; } catch (e) {} if (nl === 'snooze' && !(until > nowT)) continue; S.hide.add(k); if (!S.hideWhy.has(k)) S.hideWhy.set(k, nl); } }
  for (const b of S.blocked) { try { for (const k of JSON.parse(b.credits || '[]')) S.hide.add(k); } catch (e) {} }
  S.together = new Map(); S.asksIn = []; S.asksDone = []; S.asksOut = new Set();
  return S;
}
const setPref = (env, k, v) => env.DB.prepare('INSERT OR REPLACE INTO prefs (k,v) VALUES (?1,?2)').bind(k, JSON.stringify(v)).run();
const asTile = (r) => ({ kind: r.kind, id: r.tid, [r.kind === 'movie' ? 'title' : 'name']: r.title, poster_path: r.poster || null, backdrop_path: r.backdrop || null, [r.kind === 'movie' ? 'release_date' : 'first_air_date']: r.year || '', pin: xj(r.extra).svc || null });
const xj = (s) => { try { return JSON.parse(s || '{}') || {}; } catch (e) { return {}; } };
const pinOf = (env, k) => { const r = env.S && env.S.our && env.S.our.get(k); const p = r ? xj(r.extra).svc : null; return p && SERVICES.some((s) => s.id === p) && jwSvc(k, p) === p ? p : null; };
const fmtDay = (d) => { const t = new Date(d + 'T12:00:00Z'); return isNaN(t) ? '' : new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(t); };

function actBtn(c, a, k, opts = {}) {
  const S = c.env.S, o = nm(otherOf(S.u));
  const D = {
    our: [S.our.has(k), ICON.plus, ICON.check, 'Add to Queue', 'In Queue'],
    never: [S.never.has(k), ICON.never, ICON.never, 'Never suggest', 'Hidden'],
    nope: [Object.values(S.nope || {}).some((m) => m.has(k)), ICON.never, ICON.never, 'Not interested', 'Not interested'],
    wait: [S.waiting.has(k), ICON.bell, ICON.check, "Tell us when it's streaming", 'Waiting for it'],
    later: [S.waiting.has(k), ICON.plus, ICON.check, 'Save for when it streams', 'Saved for when it streams'],
    ask: [S.asksOut.has(k), ICON.heart, ICON.check, 'Ask ' + o, 'Asked ' + o],
    together: [S.together.has(k), ICON.heart, ICON.check, 'Watch together', 'In Watch together'],
    loved: [Object.values(S.loved || {}).some((m) => m.has(k)), ICON.heartO, ICON.heart, 'Love it', 'Loved'],
  }[a];
  const [on, i0, i1, l0, l1] = D;
  const ic = opts.ic && (!c.tv || opts.bare);
  return `<a class="btn${ic ? ' ic' : ''}${on ? ' on' : ''}" href="#" data-act="${a}" data-k="${k}" data-ic="${opts.ic ? 1 : 0}" aria-label="${esc(on ? l1 : l0)}"${opts.first ? ' data-first' : ''}>${on ? i1 : i0}${ic ? '' : esc(on ? l1 : l0)}</a>`;
}
const playBtn = (c, first = true, k = '', sid = '') => `<a class="btn play" href="#"${first ? ' data-first' : ''} ${k && sid ? 'data-play="' + k + ':' + sid + '"' : 'data-soon="' + SOON.play + '"'}>${ICON.play}${c.tv ? 'Play' : 'Play on TV'}</a>`;

// expected streaming date, for Waiting for
async function expected(env, kind, id) {
  try {
    if (kind === 'movie') {
      const d = await tmdb(env, '/movie/' + id + '/release_dates');
      const us = (d.results || []).find((r) => r.iso_3166_1 === 'US');
      const dig = us && us.release_dates.filter((r) => r.type === 4).map((r) => r.release_date.slice(0, 10)).sort()[0];
      return dig || '';
    }
    const d = await tmdb(env, '/tv/' + id, { language: 'en-US' });
    return d.first_air_date && d.first_air_date > addDays(0) ? d.first_air_date : '';
  } catch (e) { return ''; }
}

async function doAct(c, b) {
  const env = c.env, S = env.S, db = env.DB, u = S.u || 'tv';
  const a = String(b.a || ''), k = String(b.k || ''), on = !!b.on, t = Date.now();
  const res = (o) => o;
  let m;
  if (a === 'answer' || a === 'seen') {
    const id = parseInt(b.id, 10);
    if (a === 'seen') { await db.prepare('UPDATE asks SET seen=1 WHERE id=?1 AND from_u=?2').bind(id, u).run(); return { ok: true, reload: true }; }
    const r = await db.prepare("SELECT * FROM asks WHERE id=?1 AND to_u=?2 AND status='open'").bind(id, u).first();
    if (!r) return { ok: true, reload: true };
    await db.prepare('UPDATE asks SET status=?1, answered=?2 WHERE id=?3').bind(b.yes ? 'yes' : 'no', t, id).run();
    if (b.yes) await db.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)').bind('together', r.kind, r.tid, r.title, r.poster, r.backdrop, r.year, r.from_u + '+' + r.to_u, t).run();
    return { ok: true, reload: true, msg: b.yes ? 'Added to Watch together' : 'Okay, not this one' };
  }
  if ((m = k.match(/^person:(\d+)$/)) && a === 'block') {
    const pid = +m[1];
    if (!on) { await db.prepare('DELETE FROM blocked WHERE pid=?1').bind(pid).run(); return { ok: true, reload: true, msg: 'Unblocked' }; }
    const d = await tmdb(env, '/person/' + pid, { append_to_response: 'combined_credits' });
    const keys = ((d.combined_credits || {}).cast || []).filter((x) => (x.media_type === 'movie' ? (x.order ?? 99) <= 5 : x.media_type === 'tv' && (x.episode_count || 0) >= 4)).map((x) => x.media_type + ':' + x.id);
    await db.prepare('INSERT OR REPLACE INTO blocked (pid,name,profile,by,at,credits) VALUES (?1,?2,?3,?4,?5,?6)').bind(pid, d.name, d.profile_path || '', u, t, JSON.stringify([...new Set(keys)])).run();
    return { ok: true, reload: true, msg: 'Blocked. Nothing with ' + d.name + ' will show up' };
  }
  if (a === 'chan') {
    const ch = { off: [], offNews: [], add: [], addNews: [], ...(S.prefs.channels || {}) };
    const mm = k.match(/^(svc|news):([a-z0-9]+)$/);
    if (!mm) return { ok: false };
    let name = '';
    if (mm[1] === 'svc') {
      const id = mm[2], base = BASE_SERVICES.find((s) => s.id === id);
      if (!on && SERVICES.length <= 1) return { ok: false, msg: 'Keep at least one service' };
      if (base) { name = base.name; ch.off = ch.off.filter((x) => x !== id); if (!on) ch.off.push(id); }
      else {
        ch.add = ch.add.filter((x) => x.id !== id);
        if (on) {
          const pid = parseInt(id.slice(1), 10);
          const d = await tmdb(env, '/watch/providers/tv', { watch_region: 'US', language: 'en-US' });
          const p = (d.results || []).find((x) => x.provider_id === pid);
          if (!p) return { ok: false, msg: 'Could not find that service' };
          name = p.provider_name; ch.add.push({ id, name: p.provider_name, p: [pid], logo: p.logo_path });
        } else name = ((S.prefs.channels || {}).add || []).find((x) => x.id === id)?.name || 'Service';
      }
    } else {
      const id = mm[2], n = BASE_NEWS.find((x) => x.id === id) || EXTRA_NEWS.find((x) => x.id === id);
      if (!n) return { ok: false };
      name = n.name;
      if (BASE_NEWS.includes(n)) { ch.offNews = ch.offNews.filter((x) => x !== id); if (!on) ch.offNews.push(id); }
      else { ch.addNews = ch.addNews.filter((x) => x !== id); if (on) ch.addNews.push(id); }
    }
    await setPref(env, 'channels', ch);
    return { ok: true, reload: true, msg: name + (on ? ' added' : ' removed') };
  }
  if (!(m = k.match(/^(movie|tv):(\d+)$/))) return { ok: false };
  const kind = m[1], id = +m[2];
  if (a === 'swipe') {
    const o = otherOf(u);
    if (!o) return { ok: false };
    await db.prepare('INSERT OR REPLACE INTO swipes (u,kind,tid,yes,at) VALUES (?1,?2,?3,?4,?5)').bind(u, kind, id, b.v === 2 ? 2 : b.yes ? 1 : 0, t).run();
    if (!b.yes || b.v === 2) return { ok: true };
    const their = await db.prepare('SELECT yes FROM swipes WHERE u=?1 AND kind=?2 AND tid=?3').bind(o, kind, id).first();
    if (!their || their.yes !== 1) return { ok: true };
    const d = await tmdb(env, '/' + kind + '/' + id, { language: 'en-US' });
    await db.prepare('INSERT OR IGNORE INTO items (list,kind,tid,title,poster,backdrop,year,by,at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)').bind('together', kind, id, nameOf(d), d.poster_path || '', d.backdrop_path || '', d.release_date || d.first_air_date || '', 'match', t).run();
    return { ok: true, match: true, title: nameOf(d) };
  }
  if (a === 'watched') {
    if (!on) { await db.prepare("DELETE FROM items WHERE list='watched' AND kind=?1 AND tid=?2").bind(kind, id).run(); return { ok: true, on: false, msg: 'Marked as not watched' }; }
    const old = await db.prepare("SELECT extra FROM items WHERE list='watched' AND kind=?1 AND tid=?2").bind(kind, id).first();
    if (old) { const ex = xj(old.extra); ex.marked = 1; await db.prepare("UPDATE items SET extra=?1 WHERE list='watched' AND kind=?2 AND tid=?3").bind(JSON.stringify(ex), kind, id).run(); }
    else { const d = await tmdb(env, '/' + kind + '/' + id, { language: 'en-US' }); await db.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind('watched', kind, id, nameOf(d), d.poster_path || '', d.backdrop_path || '', d.release_date || d.first_air_date || '', u, t, JSON.stringify({ n: 0, marked: 1 })).run(); }
    return { ok: true, on: true, msg: 'Marked as watched' };
  }
  if (a === 'unplay') {
    await db.prepare("DELETE FROM items WHERE list='played' AND kind=?1 AND tid=?2").bind(kind, id).run();
    return { ok: true, on: true, msg: 'Removed from Keep watching' };
  }
  if (a === 'arrok') {
    const r = S.waiting.get(k) || (S.arrived && S.arrived.get(k));
    if (r) { const ex = xj(r.extra); ex.ok = 1; await db.prepare("UPDATE items SET extra=?1 WHERE list='waiting' AND kind=?2 AND tid=?3").bind(JSON.stringify(ex), kind, id).run(); }
    return { ok: true, reload: true };
  }
  const MSG = {
    our: ['Added to Queue', 'Removed from Queue'],
    never: ["Hidden. We won't suggest it again", 'It can be suggested again'],
    nope: ['Got it. Less like this from now on', 'It can be suggested again'],
    top: ['Moved to the top of your Queue', ''],
    snooze: ['Hidden for a month', 'It can be suggested again'],
    wait: ["We'll tell you when it's streaming", 'Removed from Waiting for'],
    later: ["Saved. It pops up on Home when it's streaming", 'Removed'],
    together: ['Added to Watch together', 'Removed from Watch together'],
    loved: ['Loved. We’ll suggest more like it', 'Removed from Loved'],
    ask: ['Sent. ' + nm(otherOf(u)) + ' sees it next time Our Screen opens', 'Ask taken back'],
  };
  if (!MSG[a]) return { ok: false };
  const soft = a === 'nope' || a === 'snooze'; // the two light answers from the hold menu, kept per person
  if (a === 'ask') {
    const o = otherOf(u);
    if (!o) return { ok: false, msg: 'Asking works from your phones' };
    await db.prepare("DELETE FROM asks WHERE from_u=?1 AND kind=?2 AND tid=?3 AND status='open'").bind(u, kind, id).run();
    if (on) {
      const d = await tmdb(env, '/' + kind + '/' + id, { language: 'en-US' });
      await db.prepare('INSERT INTO asks (from_u,to_u,kind,tid,title,poster,backdrop,year,at) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9)').bind(u, o, kind, id, nameOf(d), d.poster_path || '', d.backdrop_path || '', d.release_date || d.first_air_date || '', t).run();
      S.asksOut.add(k);
    } else S.asksOut.delete(k);
  } else {
    if (a === 'top') { await db.prepare("UPDATE items SET at=?1 WHERE list='our' AND kind=?2 AND tid=?3").bind(t, kind, id).run(); return { ok: true, on: true, msg: MSG.top[0] }; }
    const list = a === 'wait' || a === 'later' ? 'waiting' : a === 'loved' || soft ? a + ':' + u : a;
    const store = a === 'loved' ? (S.loved[u] = S.loved[u] || new Map()) : soft ? (S[a][u] = S[a][u] || new Map()) : S[list];
    if (on) {
      const d = await tmdb(env, '/' + kind + '/' + id, { language: 'en-US' });
      const ex = a === 'wait' || a === 'later' ? JSON.stringify({ exp: await expected(env, kind, id) }) : a === 'snooze' ? JSON.stringify({ until: t + 30 * 864e5 }) : null;
      await db.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind(list, kind, id, nameOf(d), d.poster_path || '', d.backdrop_path || '', d.release_date || d.first_air_date || '', u, t, ex).run();
      await db.prepare('INSERT OR REPLACE INTO meta (k,g,at) VALUES (?1,?2,?3)').bind(k, (d.genres || []).map((g) => g.id).join('.'), t).run().catch(() => {}); // genres, for the taste learning
      store.set(k, {});
    } else {
      if (soft) await db.prepare("DELETE FROM items WHERE (list LIKE 'nope:%' OR list LIKE 'snooze:%') AND kind=?1 AND tid=?2").bind(kind, id).run();
      else if (a === 'loved') { await db.prepare("DELETE FROM items WHERE list LIKE 'loved:%' AND kind=?1 AND tid=?2").bind(kind, id).run(); for (const m of Object.values(S.loved)) m.delete(k); }
      else await db.prepare('DELETE FROM items WHERE list=?1 AND kind=?2 AND tid=?3').bind(list, kind, id).run();
      store.delete(k);
    }
  }
  if (soft) return { ok: true, on, msg: MSG[a][on ? 0 : 1] };
  return { ok: true, on, msg: MSG[a][on ? 0 : 1], html: actBtn(c, a, k), html1: actBtn(c, a, k, { ic: 1 }) };
}

// the one card at the top of Home
async function homeCard(c, pool) {
  const S = c.env.S, env = c.env, f = c.card;
  const det = (kind, id) => tmdb(env, '/' + kind + '/' + id, { language: 'en-US' }).catch(() => ({}));
  if (S.u && S.asksIn.length && (!f || f === 'ask')) {
    const a = S.asksIn[0], d = await det(a.kind, a.tid);
    const x = { ...d, kind: a.kind, id: a.tid, title: a.title, name: a.title, backdrop_path: d.backdrop_path || a.backdrop };
    const more = S.asksIn.length > 1 ? ` · ${S.asksIn.length - 1} more waiting` : '';
    return hero(c, x, { tag: nm(a.from_u) + ' picked this to watch together', meta: esc([yearOf(d), genreOf(d)].filter(Boolean).join(' · ')) + more, ov: d.overview, btns: `<a class="btn play" href="#" data-first data-act="answer" data-id="${a.id}" data-yes="1">${ICON.heart}Yes</a><a class="btn" href="#" data-act="answer" data-id="${a.id}" data-yes="0">Not interested</a><a class="btn" href="#" data-open="${a.kind}:${a.tid}">${ICON.info}${c.tv ? 'More info' : 'Info'}</a>` });
  }
  if (S.u && S.asksDone.length && (!f || f === 'answer')) {
    const a = S.asksDone[0], yes = a.status === 'yes';
    return hero(c, { kind: a.kind, id: a.tid, title: a.title, backdrop_path: a.backdrop }, { tag: nm(a.to_u) + (yes ? ' said yes' : ' said not for me'), meta: yes ? "It's in Watch together" : 'Maybe another night', btns: `<a class="btn play" href="#" data-first data-act="seen" data-id="${a.id}">OK</a>${yes ? `<a class="btn" href="${L(c, '/list?l=together')}">${ICON.list}Watch together</a>` : ''}` });
  }
  const arr = [...(S.arrived || new Map()).values()].map((r) => ({ r, ex: xj(r.extra) })).filter((o) => o.ex.arrived && !o.ex.ok && !(S.played && S.played.has(o.r.kind + ':' + o.r.tid))).sort((a, b) => (b.ex.arrAt || 0) - (a.ex.arrAt || 0));
  if (arr.length && (!f || f === 'arrived')) {
    const { r, ex } = arr[0], d = await det(r.kind, r.tid);
    return hero(c, { ...d, kind: r.kind, id: r.tid, title: r.title, name: r.title, backdrop_path: d.backdrop_path || r.backdrop }, { cls: 'arr', svc: ex.svc, tag: 'Now streaming', meta: esc(['You were waiting for it · Arrived ' + (ex.arrived === addDays(0) ? 'today' : fmtDay(ex.arrived)), yearOf(d), genreOf(d)].filter(Boolean).join(' · ')) + (arr.length > 1 ? ' · ' + (arr.length - 1) + ' more arrived' : ''), ov: d.overview, btns: `${playBtn(c, true, r.kind + ':' + r.tid, ex.svc)}<a class="btn" href="#" data-open="${r.kind}:${r.tid}">${ICON.info}${c.tv ? 'More info' : 'Info'}</a><a class="btn" href="#" data-act="arrok" data-k="${r.kind}:${r.tid}">Got it</a>` });
  }
  const sun = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(new Date()) === 'Sun';
  if (f === 'sunday') {
    const seen = new Set(), five = [];
    const ok = (x) => x.poster_path && !S.hide.has(x.kind + ':' + x.id) && !seen.has(x.kind + ':' + x.id) && seen.add(x.kind + ':' + x.id);
    const mv = pool.movies.filter(ok), tv = pool.shows.filter(ok);
    [mv[0], tv[0], mv[1], tv[1], mv[2]].forEach((x) => x && five.push(x));
    for (const x of mv.slice(3).concat(tv.slice(2))) if (five.length < 5) five.push(x);
    if (five.length) return `<section class="sunday"><div class="sun-h"><span class="tag">Sunday</span><h1>New for you this week</h1><p class="ov">Five picks that landed on your services this week.</p></div><div class="rl sun-l">${five.map((x, i) => tile(c, x, 'poster', i === 0 ? { first: 1 } : {})).join('')}</div></section>`;
  }
  return '';
}

function emptyBox(title, text) { return `<div class="empty"><b>${title}</b>${text}</div>`; }

// Queue order: shows with a new episode in the last 14 days first (newest first), then the rest, newest added first
async function queueSorted(c) {
  const env = c.env, rows = [...env.S.our.values()];
  const tvs = rows.filter((r) => r.kind === 'tv').slice(0, 8);
  const ds = await Promise.all(tvs.map((r) => tmdb(env, '/tv/' + r.tid, { language: 'en-US' }).catch(() => null)));
  const fresh = new Map(), now = Date.now();
  tvs.forEach((r, i) => { const d = ds[i]; if (!d) return; let best = 0; for (const e of [d.last_episode_to_air, d.next_episode_to_air]) { const t = e && e.air_date ? Date.parse(e.air_date) : 0; if (t && now - t < 14 * 864e5 && t <= now + 864e5 && t > best) best = t; } if (best) fresh.set('tv:' + r.tid, best); });
  return rows.map((r, i) => ({ r, i, f: fresh.get(r.kind + ':' + r.tid) || 0, q: r.at || 0 })).sort((x, y) => (y.q - x.q) || (y.f - x.f) || (x.i - y.i)).map((x) => x.r);
}

async function waitSorted(c) {
  const env = c.env, today = addDays(0);
  const cl = ((await env.UI.get('coming:v1', 'json').catch(() => null)) || {}).l || [];
  const cm = new Map(cl.map((x) => ['movie:' + x.id, x]));
  const plus = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const soonest = plus(today, 14);
  const month = (d) => new Date(d + 'T12:00:00Z').toLocaleDateString('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });
  c.__wk = new Map();
  const out = [...env.S.waiting.values()].map((r) => {
    const k = r.kind + ':' + r.tid, ex = xj(r.extra), x = cm.get(k);
    let key, lab;
    if (x && x.date >= today && x.svc && svc(x.svc)) { key = x.date; lab = 'Streaming ' + fmtDay(x.date).replace(/, [0-9]{4}$/, '') + ' on ' + svc(x.svc).name; }
    else if (ex.on && ex.on.length) { key = '9000'; lab = 'On ' + ex.on[0] + ' · not yours'; }
    else if (r.kind === 'tv' && ex.exp && ex.exp >= today) { key = ex.exp; lab = 'Expected ' + fmtDay(ex.exp); }
    else if (r.kind === 'movie' && (ex.exp || ex.th)) { let g = ex.exp ? plus(ex.exp, 45) : plus(ex.th, 100); if (g < soonest) g = soonest; key = g; lab = 'Estimated ' + month(g); }
    else { key = '9500'; lab = ex.exp ? 'Out · not on your services yet' : 'Not streaming yet'; }
    c.__wk.set(k, lab);
    return { r, key };
  });
  return out.sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : (b.r.at || 0) - (a.r.at || 0))).map((o) => o.r);
}
async function pageList(c, url) {
  const S = c.env.S;
  const LV = new Map(Object.values(S.loved).flatMap((m) => [...m.entries()]));
  const G = (k) => (k === 'loved' ? LV : S[k]);
  const tab = ['our', 'together', 'waiting', 'loved'].includes(url.searchParams.get('l')) ? url.searchParams.get('l') : 'our';
  const tabs = [['our', 'Queue'], ['loved', 'Loved'], ['waiting', 'Coming soon']];
  const rows = tab === 'our' ? await queueSorted(c) : tab === 'waiting' ? await waitSorted(c) : [...G(tab).values()];
  const sub = (r) => {
    if (tab === 'waiting' && c.__wk && c.__wk.has(r.kind + ':' + r.tid)) return c.__wk.get(r.kind + ':' + r.tid);
    if (tab === 'together') return r.by === 'match' ? 'You both said yes' : r.by && r.by.includes('+') ? nm(r.by.split('+')[1]) + ' said yes' : 'Added by ' + nm(r.by);
    if (tab === 'waiting') { const ex = xj(r.extra); return ex.arrived ? 'Streaming now' + (ex.svc && svc(ex.svc) ? ' on ' + svc(ex.svc).name : '') : ex.on && ex.on.length ? 'On ' + ex.on[0] + ' · not yours' : ex.exp && ex.exp >= addDays(0) ? 'Expected ' + fmtDay(ex.exp) : ex.exp ? 'Out · not on your services yet' : 'Not streaming yet'; }
    return yearOf(asTile(r));
  };
  const EMPTY = {
    our: ['Nothing in the Queue yet', 'Tap + on any title to save it here for later.'],
    together: ['Nothing to watch together yet', 'When you both say yes to a title, it lands here.'],
    loved: ['Nothing loved yet', 'Tap the heart on any movie or show you love. Our Screen uses your hearts, and your purchases, to find more like them.'],
    waiting: ['Not waiting for anything', "Tap + on a film or show that isn't streaming yet. It waits here and pops up on Home the day it arrives."],
  }[tab];
  const TT = { together: 'Watch together' }[tab] || 'Queue';
  const arr = !c.tv && tab === 'our' && rows.length > 1 ? '<a class="chip txt qarr" href="#" data-qarr-btn>Rearrange</a>' : '';
  const main = `${arr ? '<div class="phr"><h1 class="ph">' + TT + '</h1>' + arr + '</div>' : '<h1 class="ph">' + TT + '</h1>'}<div class="chips lchips">${tabs.map(([k, l]) => `<a class="chip txt${k === tab ? ' on' : ''}" href="${L(c, '/list?l=' + k)}"${k === tab ? ' data-first' : ''}>${l}${G(k).size ? ` <span class="cnt">${G(k).size}</span>` : ''}</a>`).join('')}</div>${rows.length ? `<div class="grid"${!c.tv && tab === 'our' ? ' data-qarr' : ''}>${rows.map((r) => tile(c, asTile(r), 'poster', { keep: 1, sub: sub(r) })).join('')}</div>` : emptyBox(EMPTY[0], EMPTY[1])}${credit()}`;
  return shell(c, TT, main, { tab: 'list', pad: true });
}

const PICK_JS = String.raw`(function(){
var D=JSON.parse(document.getElementById('deck').textContent),g=document.getElementById('pgrid'),mt=document.getElementById('match');
var IX='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',IQ='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 9a3 3 0 1 1 4.4 2.65c-.9.5-1.4 1.15-1.4 2.1v.5"/><path d="M12 18.2h.01"/></svg>',IY='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7"/></svg>';
function esc3(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function end(){g.innerHTML='<div class="pk-end"><b>That’s all for now</b><span>Come back later, or get more titles to pick from.</span><a class="btn play" href="">More titles</a></div>';}
function tile(x){var d=document.createElement('div');d.className='gc';d.innerHTML='<a class="gc-p" href="#" data-open="'+x.k+'"><img class="bg" src="'+x.p+'" alt="">'+(x.l?'<img class="logo" src="'+x.l+'" alt="">':'')+'</a><div class="gc-t">'+esc3(x.t)+'</div><div class="gc-m">'+esc3(x.m)+'</div><div class="gc-v"><a href="#" data-v="0" aria-label="No">'+IX+'</a><a href="#" data-v="2" aria-label="Maybe">'+IQ+'</a><a href="#" data-v="1" class="y" aria-label="Yes">'+IY+'</a></div>';
 d.querySelector('.gc-v').addEventListener('click',function(e){var b=e.target.closest('a[data-v]');if(!b)return;e.preventDefault();e.stopPropagation();if(d.__done)return;d.__done=1;var v=+b.getAttribute('data-v');
  fetch('/m/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'swipe',k:x.k,yes:v===1,v:v})}).then(function(r){return r.json()}).then(function(r){if(r&&r.match){mt.querySelector('p').textContent=x.t+' is in Watch together';mt.classList.add('on');setTimeout(function(){mt.classList.remove('on')},2600);}}).catch(function(){if(window.__toast)window.__toast('No connection, that answer was not saved');});
  d.classList.add('gone');setTimeout(function(){d.remove();if(!g.querySelector('.gc'))end();},220);});
 return d;}
if(!D.length)end();else D.forEach(function(x){g.appendChild(tile(x));});
mt.addEventListener('click',function(){mt.classList.remove('on')});
})();`;

async function pagePick(c) {
  const S = c.env.S, env = c.env, u = S.u, o = otherOf(u), db = env.DB;
  const [mine, theirs] = await db.batch([db.prepare('SELECT kind,tid,yes,at FROM swipes WHERE u=?1').bind(u || '-'), db.prepare('SELECT kind,tid,yes,at FROM swipes WHERE u=?1 ORDER BY at DESC').bind(o || '-')]);
  const seen = new Set((mine.results || []).filter((r) => r.yes !== 2 || Date.now() - r.at < 3 * 864e5).map((r) => r.kind + ':' + r.tid));
  const pg = 1 + Math.floor(seen.size / 50);
  const F = { 'vote_count.gte': 250 };
  const [m1, m2, t1, t2] = await Promise.all([disco(env, 'movie', F, null, pg), disco(env, 'movie', F, null, pg + 1), disco(env, 'tv', F, null, pg), disco(env, 'tv', F, null, pg + 1)]);
  const ok = (k) => !seen.has(k) && !S.hide.has(k) && !S.together.has(k);
  const theirYes = (theirs.results || []).filter((r) => r.yes === 1 && ok(r.kind + ':' + r.tid)).slice(0, 8);
  const tx = await Promise.all(theirYes.map((r) => tmdb(env, '/' + r.kind + '/' + r.tid, { language: 'en-US' }).then((d) => ({ ...d, kind: r.kind })).catch(() => null)));
  const pool = [], used = new Set();
  const push = (x) => { const k = x.kind + ':' + x.id; if (!x || !x.poster_path || used.has(k) || !ok(k) || !okOrigin(x, env)) return; used.add(k); pool.push(x); };
  tx.filter(Boolean).forEach(push);
  const ms = m1.concat(m2), ts = t1.concat(t2);
  for (let i = 0; i < 40; i++) { if (ms[i]) push(ms[i]); if (ts[i]) push(ts[i]); }
  const deck = pool.slice(0, 24);
  const ws = await Promise.all(deck.map((x) => whereIs(env, x.kind, x.id)));
  const D = deck.map((x, i) => { const s = (c.env.OWNSET && c.env.OWNSET.has(x.kind + ':' + x.id)) ? 'prime' : ws[i].mine[0]; return { k: x.kind + ':' + x.id, t: nameOf(x), m: [yearOf(x), x.kind === 'tv' ? 'Series' : genreOf(x).split(' · ')[0], s ? svc(s).name : ''].filter(Boolean).join(' · '), p: IMG + 'w342' + x.poster_path, l: s ? IMG + 'w154' + svc(s).logo : '' }; });
  const active = (theirs.results || []).some((r) => Date.now() - r.at < 10 * 60e3);
  const main = `<div class="mh"><h1>Pick together</h1><span class="mhr">${active ? `<span class="pill"><span class="dot"></span>${nm(o)}</span>` : ''}<a class="pill" href="${L(c, '/list?l=together')}">${ICON.heart}${S.together.size}</a></span></div><div class="pgw"><div class="pgrid" id="pgrid"></div><div class="match" id="match">${ICON.heart}<h2>It's a match</h2><p></p></div></div><script type="application/json" id="deck">${JSON.stringify(D).replace(/</g, '\\u003c')}</script><script>${PICK_JS}</script>`;
  return shell(c, 'Pick together', main, { tab: 'pick' });
}

function pageSettings(c) {
  const S = c.env.S;
  const minus = '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M5 12h14" stroke="#e5383b" stroke-width="3" stroke-linecap="round"/></svg>';
  const rm = (k, n) => `<a class="rm" href="#" data-act="chan" data-k="${k}" data-on="0" aria-label="Remove ${esc(n)}">${minus}</a>`;
  const sicon = (s) => `<img class="li-i" src="${IMG}w154${s.logo}" alt="">`;
  const nicon = (n) => n.img ? `<img class="li-i news${n.contain ? ' contain' : ''}" src="${n.img}" alt="">` : `<span class="li-i news txtl">${esc(n.name)}</span>`;
  const who = c.tv ? '' : `<h2 class="sl">Who's watching</h2><div class="list"><a class="li" href="/m/who?next=/m/settings"><span class="who-s" style="background:${PCOL[S.u] || '#3a3c45'}">${esc((PEOPLE[S.u] || '?')[0])}</span><span class="n">${esc(nm(S.u))}<small>This phone is ${esc(nm(S.u))}'s. Tap to switch</small></span><span class="chev">›</span></a></div>`;
  const main = `<h1 class="ph">Settings</h1><div class="setwrap"><section>${who}<h2 class="sl">My channels</h2><p class="intro">Add or remove a service or news app. It shows up, or disappears, everywhere on Our Screen, for everyone in the house.</p><a class="addc" href="${L(c, '/settings/add')}" data-first>${ICON.plus}Add a channel</a><h3 class="sl">Streaming services · ${SERVICES.length}</h3><div class="list">${SERVICES.map((s) => `<div class="li">${sicon(s)}<span class="n">${esc(s.name)}</span>${rm('svc:' + s.id, s.name)}</div>`).join('')}</div><h3 class="sl">News and video · ${NEWS.length}</h3><div class="list">${NEWS.map((n) => `<div class="li">${nicon(n)}<span class="n">${esc(n.name)}</span>${rm('news:' + n.id, n.name)}</div>`).join('')}</div></section><section><h2 class="sl" id="countries">Countries</h2><p class="intro">Only movies and shows from the countries switched on are shown, for everyone in the house. Search still finds anything you type by name.</p><div class="list">${COUNTRIES.map(([k, n]) => { const on = c.env.OC.includes(k); return `<a class="li tg" href="${L(c, '/settings/country?c=' + k + '&on=' + (on ? 0 : 1))}"><span class="n">${esc(n)}</span><span class="sw${on ? ' on' : ''}"><i></i></span></a>`; }).join('')}</div><h2 class="sl" id="anim">Animation</h2><div class="list"><a class="li tg" href="${L(c, '/settings/anim?on=' + (c.env.NOANIM ? 1 : 0))}"><span class="n">Animated movies and shows<small>When off, cartoons and animated films are left out everywhere. Search still finds them by name.</small></span><span class="sw${c.env.NOANIM ? '' : ' on'}"><i></i></span></a></div><h2 class="sl" id="real">Reality TV</h2><div class="list"><a class="li tg" href="${L(c, '/settings/real?on=' + (c.env.NOREAL ? 1 : 0))}"><span class="n">Reality shows<small>When off, reality TV is left out everywhere. Search still finds it by name.</small></span><span class="sw${c.env.NOREAL ? '' : ' on'}"><i></i></span></a></div><h2 class="sl">People and home</h2><div class="list"><a class="li" href="/m/setup"><span class="n">${esc(PROFILES.map((p) => p.name).join(', '))}<small>${Math.abs(+HOME.lat) > 0 ? 'Emergency alerts on for ' + esc(HOME.place || 'your home') : 'Emergency alerts off: no home spot set'}</small></span><span class="chev">›</span></a></div>${c.env.AI ? `<h2 class="sl" id="ai">AI picks</h2><div class="list"><a class="li tg" href="${L(c, '/settings/ai?on=' + (c.env.S.prefs.aipicks === true ? 0 : 1))}"><span class="n">A row picked by AI for each person<small>Uses a little of your Cloudflare Workers AI allowance once a day.</small></span><span class="sw${c.env.S.prefs.aipicks === true ? ' on' : ''}"><i></i></span></a></div>` : ''}<h2 class="sl" id="marvel">Superheroes</h2><div class="list"><a class="li tg" href="${L(c, '/settings/marvel?on=' + (c.env.NOMARVEL ? 0 : 1))}"><span class="n">Hide superhero movies and shows<small>When on, Marvel, DC and other superhero titles are left out everywhere. Search still finds them by name.</small></span><span class="sw${c.env.NOMARVEL ? ' on' : ''}"><i></i></span></a></div><h2 class="sl">Fire Stick</h2><a class="addc reset" href="#" data-fresh>${ICON.reset}Fresh start: stop all apps and empty their cache</a><h2 class="sl">More</h2><div class="list"><a class="li" href="${L(c, '/list?l=waiting')}"><span class="n">Saved for when it streams<small>${S.waiting.size ? S.waiting.size + (S.waiting.size === 1 ? ' title' : ' titles') + ' not out yet' : 'Titles you saved before they were out'}</small></span><span class="chev">›</span></a><a class="li" href="${L(c, '/settings/never')}"><span class="n">Hidden titles<small>${S.hideWhy.size ? S.hideWhy.size + (S.hideWhy.size === 1 ? ' title' : ' titles') + ' hidden' : 'Titles you hid'}</small></span><span class="chev">›</span></a><a class="li" href="${L(c, '/settings/blocked')}"><span class="n">Blocked actors<small>${S.blocked.length ? S.blocked.map((b) => esc(b.name)).slice(0, 3).join(', ') + (S.blocked.length > 3 ? ' and ' + (S.blocked.length - 3) + ' more' : '') : 'Never show anything with them'}</small></span><span class="chev">›</span></a></div><h2 class="sl">About</h2><p class="intro">Our Screen is free for personal use and its code is open, made at boing.land. This product uses the TMDB API but is not endorsed or certified by TMDB. Where-to-watch data is provided by JustWatch through TMDB.</p></section></div>`;
  return shell(c, 'Settings', main, { back: true, tab: 'settings', pad: true });
}

async function pageAdd(c) {
  const plus = '<svg width="14" height="14" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#34c759" stroke-width="3" stroke-linecap="round"/></svg>';
  const add = (k, n) => `<a class="rm ad" href="#" data-act="chan" data-k="${k}" data-on="1" aria-label="Add ${esc(n)}">${plus}</a>`;
  const curP = new Set(SERVICES.flatMap((s) => s.p));
  const offBase = BASE_SERVICES.filter((s) => !SERVICES.some((x) => x.id === s.id));
  const d = await tmdb(c.env, '/watch/providers/tv', { watch_region: 'US', language: 'en-US' }).catch(() => ({ results: [] }));
  const pr = (p) => (p.display_priorities || {}).US ?? 999;
  const prov = (d.results || []).filter((p) => !curP.has(p.provider_id) && !BASE_SERVICES.some((s) => s.p.includes(p.provider_id)) && !/channel|with ads|amazon|standard|basic|premium|plus ad|apple tv store|google play|fandango|microsoft|youtube$/i.test(p.provider_name)).sort((a, b) => pr(a) - pr(b)).slice(0, 30);
  const newsOff = BASE_NEWS.filter((n) => !NEWS.some((x) => x.id === n.id)).concat(EXTRA_NEWS.filter((n) => !NEWS.some((x) => x.id === n.id)));
  const li = (img, name, sub, k) => `<div class="li">${img}<span class="n">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span>${add(k, name)}</div>`;
  const main = `<h1 class="ph">Add a channel</h1><div class="setwrap"><section><h2 class="sl">Free news</h2><div class="list">${newsOff.map((n) => li(n.img ? `<img class="li-i news${n.contain ? ' contain' : ''}" src="${n.img}" alt="">` : `<span class="li-i news txtl">${esc(n.name)}</span>`, n.name, n.city || n.area, 'news:' + n.id)).join('') || '<div class="li"><span class="n">All news channels are already on</span></div>'}</div></section><section><h2 class="sl">Streaming services</h2><div class="list">${offBase.map((s) => li(`<img class="li-i" src="${IMG}w154${s.logo}" alt="">`, s.name, 'Removed earlier', 'svc:' + s.id)).join('') || '<div class="li"><span class="n">Every service Our Screen can open is already on</span></div>'}</div>${credit()}</section></div>`;
  return shell(c, 'Add a channel', main, { back: true, tab: 'settings', pad: true });
}

function pageNever(c) {
  const S = c.env.S, u = S.u || 'tv', now = Date.now();
  const mine = (o) => { const seen = new Set(); return Object.keys(o).filter((w) => !S.u || w === u || w === 'tv').flatMap((w) => [...o[w].values()]).filter((r) => !seen.has(r.kind + ':' + r.tid) && seen.add(r.kind + ':' + r.tid)); };
  const forever = [...S.never.values()], nope = mine(S.nope).filter((r) => !S.never.has(r.kind + ':' + r.tid)), later = mine(S.snooze).filter((r) => (xj(r.extra).until || 0) > now && S.hideWhy.get(r.kind + ':' + r.tid) === 'snooze');
  const sec = (title, rows) => (rows.length ? `<section class="row"><div class="rh"><h2>${title}</h2></div></section><div class="grid">${rows.map((r) => tile(c, asTile(r), 'poster', { keep: 1 })).join('')}</div>` : '');
  const main = `<h1 class="ph">Hidden titles <span>Hold a title to bring it back</span></h1>${forever.length + nope.length + later.length ? sec('Not for me', nope) + sec('Not now', later) + sec('Removed forever', forever) : emptyBox('Nothing hidden', 'Hold any poster for a second to hide it.')}`;
  return shell(c, 'Hidden titles', main, { back: true, tab: 'settings', pad: true });
}
function pageBlocked(c) {
  const S = c.env.S;
  const main = `<h1 class="ph">Blocked actors <span>Nothing with them shows up anywhere</span></h1><div class="setwrap"><section>${S.blocked.length ? `<div class="list">${S.blocked.map((b) => `<div class="li"><span class="who-s av">${b.profile ? `<img src="${IMG}w185${b.profile}" alt="">` : esc(b.name[0])}</span><a class="n" href="${L(c, '/person/' + b.pid)}">${esc(b.name)}</a><a class="ub" href="#" data-act="block" data-k="person:${b.pid}" data-on="0">Unblock</a></div>`).join('')}</div>` : emptyBox('No one blocked', "Open any actor's page and tap Never show this actor.")}</section></div>`;
  return shell(c, 'Blocked actors', main, { back: true, tab: 'settings', pad: true });
}

function pageWho(c, next) {
  const opt = (u) => `<a class="who-o" href="/m/who/set?u=${u}&next=${encodeURIComponent(next)}"><span class="who-a" style="background:${PCOL[u]}">${PEOPLE[u][0]}</span><span class="who-n">${PEOPLE[u]}</span></a>`;
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="theme-color" content="#0e0f13"><meta name="apple-mobile-web-app-title" content="Our Screen"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="icon" type="image/png" href="/apple-touch-icon.png"><title>Who's watching? · Our Screen</title><link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Inter:wght@500;600;700&display=swap" rel="stylesheet"><style>*{box-sizing:border-box;margin:0;padding:0}html,body{background:#0e0f13;color:#fff;font-family:-apple-system,BlinkMacSystemFont,Inter,system-ui,sans-serif;min-height:100vh}a{color:inherit;text-decoration:none}body.shot{width:393px;height:852px;overflow:hidden}.who{min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:40px 24px;text-align:center}.shot .who{min-height:852px}.brand{font-family:'DM Serif Display',serif;font-size:22px;color:#9a9ca3}.brand{display:inline-flex;align-items:center;gap:8px}.brand .lgo{height:22px;width:auto}h1{font-weight:700;letter-spacing:-.02em;font-size:36px;margin-top:10px}.who-r{display:flex;gap:34px;margin-top:40px}.who-o{display:flex;flex-direction:column;align-items:center;gap:14px}.who-a{width:118px;height:118px;border-radius:30px;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:56px;box-shadow:0 12px 30px rgba(0,0,0,.5);transition:transform .15s}.who-o:active .who-a{transform:scale(.95)}.who-n{font-size:20px;font-weight:600}p{margin-top:44px;font-size:15px;line-height:1.5;color:#9a9ca3;max-width:300px}</style></head><body class="${c.shot ? 'shot' : ''}"><main class="who"><span class="brand">${LOGO}Our Screen</span><h1>Who's watching?</h1><div class="who-r">${PROFILES.map((p) => opt(p.id)).join('')}</div><p>This phone remembers you. You can switch any time in Settings.</p></main></body></html>`;
}

// once a day: has anything on Waiting for landed on our services?
async function checkWaiting(env) {
  const pr = await env.DB.prepare("SELECT v FROM prefs WHERE k='channels'").first();
  applyChannels(pr ? xj(pr.v) : {});
  const rows = (await env.DB.prepare("SELECT * FROM items WHERE list='waiting'").all()).results || [];
  const log = [];
  for (const r of rows) {
    const ex = xj(r.extra);
    if (ex.arrived) continue;
    if (r.kind === 'movie' && !ex.th && !ex.thTried) { // US cinema date for the Coming soon order (waitSorted), asked once per title
      const dd = await tmdb(env, '/movie/' + r.tid, { append_to_response: 'release_dates' }).catch(() => null);
      ex.thTried = 1; const t0 = dd ? usTheat(dd) : ''; if (t0) ex.th = t0;
      if (!ex.exp && dd) { const us = ((dd.release_dates || {}).results || []).find((x) => x.iso_3166_1 === 'US'); const dig = us && (us.release_dates || []).filter((x) => x.type === 4).map((x) => String(x.release_date || '').slice(0, 10)).sort()[0]; if (dig) ex.exp = dig; }
      await env.DB.prepare("UPDATE items SET extra=?1 WHERE list='waiting' AND kind=?2 AND tid=?3").bind(JSON.stringify(ex), r.kind, r.tid).run().catch(() => {});
    }
    PROV.delete(r.kind + ':' + r.tid);
    const jr = await jwCheck(env, r.kind, r.tid, r.title).catch(() => null);
    if (jr && jr.m && jr.m.length) await wmCheck(env, r.kind, r.tid).catch(() => null); // second opinion before the "Now streaming" banner
    const w = await whereIs(env, r.kind, r.tid);
    log.push([r.title, w.mine.join(',')]);
    if (!w.mine.length && jr && jr.o && jr.o.length) {
      if (!ex.ow) ex.ow = addDays(0);
      ex.on = jr.o.slice(0, 2);
      if (Date.now() - Date.parse(ex.ow) > 548 * 864e5) { await env.DB.prepare("DELETE FROM items WHERE list='waiting' AND kind=?1 AND tid=?2").bind(r.kind, r.tid).run(); log.push([r.title, 'removed after 18 months on ' + ex.on.join(', ')]); continue; }
      await env.DB.prepare("UPDATE items SET extra=?1 WHERE list='waiting' AND kind=?2 AND tid=?3").bind(JSON.stringify(ex), r.kind, r.tid).run();
      log.push([r.title, 'streaming elsewhere: ' + ex.on.join(', ')]);
      continue;
    }
    if (w.mine.length) { ex.arrived = addDays(0); ex.arrAt = Date.now(); ex.svc = w.mine[0]; await env.DB.prepare("UPDATE items SET extra=?1 WHERE list='waiting' AND kind=?2 AND tid=?3").bind(JSON.stringify(ex), r.kind, r.tid).run(); await env.DB.prepare("INSERT OR IGNORE INTO items (list,kind,tid,title,poster,backdrop,year,by,at) VALUES ('our',?1,?2,?3,?4,?5,?6,?7,?8)").bind(r.kind, r.tid, r.title, r.poster || '', r.backdrop || '', r.year || '', r.by || '', Date.now()).run(); }
  }
  await env.DB.prepare("INSERT OR REPLACE INTO links (k,v,at) VALUES ('wait:last',?1,?2)").bind(JSON.stringify({ at: new Date().toISOString(), log }), Date.now()).run().catch(() => {});
}

const CLIENT2 = String.raw`
window.__toast=toast;
window.__openK=function(k){var fk=document.createElement('a');fk.className='tile';fk.setAttribute('data-t',k);fk.innerHTML='<span class="cap"></span>';openTile(fk);};
document.addEventListener('click',function(e){
 var o=e.target.closest('[data-open]');if(o){e.preventDefault();e.stopPropagation();window.__openK(o.getAttribute('data-open'));return;}
 var b=e.target.closest('[data-act]');if(!b)return;e.preventDefault();e.stopPropagation();
 if(b.getAttribute('data-act')==='never'&&!b.classList.contains('on')&&!b.__ok){var nk=b.getAttribute('data-k')||'';var ph=(b.closest('.pk')&&b.closest('.pk').querySelector('h2'))||document.querySelector('.hero h1');var nt=ph?ph.textContent:'This title';back=window.__cur&&window.__cur();si.innerHTML='<div class="cf"><h2>'+esc2(nt)+'</h2><p>Remove it forever from suggestions and rows. You can still find it with Search.</p><div class="cf-b"><a class="btn" href="#" data-close>Cancel</a><a class="btn danger" href="#" id="cfyes">Remove forever</a></div></div>';sh.classList.add('open');document.body.classList.add('lock');document.getElementById('cfyes').onclick=function(ev){ev.preventDefault();ev.stopPropagation();closeSheet();var tl=document.querySelector('a.tile[data-t="'+nk+'"]');if(b.isConnected){b.__ok=1;b.click();b.__ok=0;}else if(tl){window.__hideTile(tl);}else{fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'never',k:nk,on:true})}).then(function(){toast('Hidden. It won’t be suggested again');});}};if(TV&&window.__set)window.__set(si.querySelector('[data-close]'));return;}
 if(b.getAttribute('data-act')==='chan'&&b.getAttribute('data-on')==='0'&&!b.__ok){var cn=(b.getAttribute('aria-label')||'').replace(/^Remove /,'');back=window.__cur&&window.__cur();si.innerHTML='<div class="cf"><h2>Remove '+esc2(cn)+'?</h2><p>It disappears everywhere on Our Screen, for everyone in the house. You can add it back any time with Add a channel.</p><div class="cf-b"><a class="btn" href="#" data-close>Cancel</a><a class="btn danger" href="#" id="cfyes">Remove</a></div></div>';sh.classList.add('open');document.body.classList.add('lock');document.getElementById('cfyes').onclick=function(ev){ev.preventDefault();ev.stopPropagation();closeSheet();b.__ok=1;b.click();};if(TV&&window.__set)window.__set(si.querySelector('[data-close]'));return;}
 if(b.classList.contains('busy'))return;b.classList.add('busy');
 var a=b.getAttribute('data-act'),k=b.getAttribute('data-k')||'',on=b.hasAttribute('data-on')?b.getAttribute('data-on')==='1':!b.classList.contains('on');
 fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:a,k:k,on:on,id:b.getAttribute('data-id'),yes:b.getAttribute('data-yes')==='1'})}).then(function(r){return r.json()}).then(function(r){
  b.classList.remove('busy');if(!r||!r.ok){toast((r&&r.msg)||'Something went wrong, try again');return;}
  if(r.msg)toast(r.msg);
  if(PF[k])delete PF[k];delete PF[k+'|r'];
  if(a==='nope'&&on){
   var inSh=b.closest('.sheet'),tl=[].slice.call(document.querySelectorAll('a.tile[data-t="'+k+'"]')).filter(function(x){return !x.closest('.sheet');});
   if(inSh){var top1=document.querySelector('.hero [data-k="'+k+'"]');closeSheet();var cu=window.__cur&&window.__cur();if(TV&&window.__set&&cu&&tl.indexOf(cu)>=0){var nx=cu.nextElementSibling||cu.previousElementSibling;if(nx&&nx.tagName==='A')window.__set(nx);}
    tl.forEach(function(x){x.classList.add('gone');setTimeout(function(){x.style.display='none';},280);});if(top1)setTimeout(function(){location.reload();},650);}
   else if(location.pathname.indexOf('/title/')>=0){setTimeout(function(){var rf=document.referrer||'';location.replace(rf.indexOf(location.origin)===0&&rf.indexOf('/title/')<0?rf:(BASE||'/'));},650);}
   else setTimeout(function(){location.reload();},650);
   return;}
  if(r.html){[].slice.call(document.querySelectorAll('[data-act="'+a+'"][data-k="'+k+'"]')).forEach(function(x){var w=document.createElement('div');w.innerHTML=x.getAttribute('data-ic')==='1'?r.html1:r.html;var n=w.firstChild;var f=window.__cur&&window.__cur()===x;if(x.hasAttribute('data-first'))n.setAttribute('data-first','');x.replaceWith(n);if(f&&window.__set)window.__set(n);});}
  if(r.reload)setTimeout(function(){location.reload()},r.msg?650:0);
  if(on&&(a==='our'||a==='wait'||a==='later')){[].slice.call(document.querySelectorAll('section.row')).forEach(function(sec){var h=sec.querySelector('h2');if(!h||h.textContent!=='Coming soon')return;[].slice.call(sec.querySelectorAll('a.tile[data-t="'+k+'"]')).forEach(function(x){x.classList.add('gone');setTimeout(function(){x.style.display='none';},280);});});}
if(a==='our'&&on){[].slice.call(document.querySelectorAll('section.row')).forEach(function(sec){var h=sec.querySelector('h2');if(!h||h.textContent.indexOf('For you')!==0)return;[].slice.call(sec.querySelectorAll('a.tile[data-t="'+k+'"]')).forEach(function(x){x.classList.add('gone');setTimeout(function(){x.style.display='none';},280);});});}
if(a==='our'&&window.__rq)window.__rq();
 }).catch(function(){b.classList.remove('busy');toast('No connection, try again');});
},true);
window.__unplay=function(a){var k=a.getAttribute('data-t');if(!k)return;
 if(TV&&window.__set&&window.__cur&&window.__cur()===a){var n=a.nextElementSibling||a.previousElementSibling;if(n&&n.tagName==='A')window.__set(n);}
 a.classList.add('gone');setTimeout(function(){if(a.classList.contains('gone'))a.style.display='none';},280);
 fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'unplay',k:k,on:true})}).then(function(r){return r.json()}).then(function(r){toast((r&&r.msg)||'Removed from Keep watching');}).catch(function(){a.classList.remove('gone');a.style.display='';toast('No connection, try again');});};
window.__unq=function(a){var k=a.getAttribute('data-t');if(!k)return;
 var inQ=function(x){var sec=x.closest('section.row'),h=sec&&sec.querySelector('h2');if(h)return h.textContent==='Queue';return location.pathname.slice(-5)==='/list'&&(location.search.indexOf('l=')<0||location.search.indexOf('l=our')>=0);};
 var ts=[].slice.call(document.querySelectorAll('a.tile[data-t="'+k+'"]'));
 if(TV&&window.__set&&window.__cur&&window.__cur()===a&&inQ(a)){var n=a.nextElementSibling||a.previousElementSibling;if(n&&n.tagName==='A')window.__set(n);}
 ts.forEach(function(x){x.removeAttribute('data-q');if(inQ(x)){x.classList.add('gone');setTimeout(function(){if(x.classList.contains('gone'))x.style.display='none';},280);}});
 fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'our',k:k,on:false})}).then(function(r){return r.json()}).then(function(){toast('Removed from Queue');}).catch(function(){ts.forEach(function(x){x.setAttribute('data-q','');x.classList.remove('gone');x.style.display='';});toast('No connection, try again');});};
window.__watched=function(a,w){var k=a.getAttribute('data-t');if(!k)return;var on=w==='watched';fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'watched',k:k,on:on})}).then(function(r){return r.json()}).then(function(r){[].slice.call(document.querySelectorAll('a.tile[data-t="'+k+'"]')).forEach(function(x){if(on)x.setAttribute('data-sn','');else x.removeAttribute('data-sn');});toast((r&&r.msg)||(on?'Marked as watched':'Marked as not watched'));}).catch(function(){toast('No connection, try again');});};
window.__hideTile=function(a,act){act=act||'never';var k=a.getAttribute('data-t');if(!k)return;var all=[].slice.call(document.querySelectorAll('a.tile[data-t="'+k+'"]'));
 if(TV&&window.__set&&window.__cur&&all.indexOf(window.__cur())>=0){var n=a.nextElementSibling||a.previousElementSibling;if(n&&n.tagName==='A')window.__set(n);}
 all.forEach(function(x){x.classList.add('gone');setTimeout(function(){if(x.classList.contains('gone'))x.style.display='none';},280);});
 var send=function(on){return fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:act,k:k,on:on})}).then(function(r){return r.json()});};
 send(true).catch(function(){all.forEach(function(x){x.classList.remove('gone');x.style.display='';});toast('No connection, try again');});
 if(PF[k])delete PF[k];delete PF[k+'|r'];
 t.innerHTML='';var sp=document.createElement('span');sp.textContent=act==='nope'?'Got it. Less like this from now on':act==='snooze'?'Hidden for a month':'Hidden. It won’t be suggested again';t.appendChild(sp);var u=document.createElement('a');u.href='#';u.className='undo';u.textContent='Undo';
 u.onclick=function(e){e.preventDefault();e.stopPropagation();clearTimeout(tt);t.classList.remove('on','u');send(false).then(function(){all.forEach(function(x){x.style.display='';x.classList.remove('gone');});toast('It’s back');});};
 t.appendChild(u);t.classList.add('on','u');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on','u');},5000);};
window.__askForever=function(a){var cap=a.querySelector('.cap');if(!sh.classList.contains('open'))back=window.__cur&&window.__cur();si.innerHTML='<div class="cf"><h2>'+esc2(cap?cap.textContent:'This title')+'</h2><p>Remove it forever from suggestions and rows. You can still find it with Search.</p><div class="cf-b"><a class="btn" href="#" data-close>Cancel</a><a class="btn danger" href="#" id="cfyes">Remove forever</a></div></div>';sh.classList.add('open');document.body.classList.add('lock');document.getElementById('cfyes').onclick=function(ev){ev.preventDefault();ev.stopPropagation();closeSheet();window.__hideTile(a);};if(TV&&window.__set)window.__set(si.querySelector('[data-close]'));};
window.__askMenuTV=function(a){var cap=a.querySelector('.cap'),h=a.getAttribute('data-h');
var keep=(a.closest&&a.closest('.sheet')&&sh.classList.contains('open'))?{h:si.innerHTML,top:si.scrollTop,k:a.getAttribute('data-t'),b:back}:null;if(!keep)back=window.__cur&&window.__cur();
function putBack(){window.__menuBack=null;si.innerHTML=keep.h;si.scrollTop=keep.top;back=keep.b;try{tintSheet();}catch(q){}var ts=si.querySelectorAll('a.tile[data-t]'),t2=null,i;for(i=0;i<ts.length;i++)if(ts[i].getAttribute('data-t')===keep.k){t2=ts[i];break;}if(window.__set)window.__set(t2||si.querySelector('[data-first]')||si.querySelector('a'));return t2;}
si.innerHTML='<div class="cf"><h2>'+esc2(cap?cap.textContent:'This title')+'</h2>'+(h?'<p>It is hidden right now.</p><div class="cf-m"><a class="btn" href="#" data-m="back">Bring it back</a><a class="btn" href="#" data-close>Cancel</a></div>':'<p>Not interested teaches Our Screen your taste. Not now hides it for a month.</p><div class="cf-m">'+(a.hasAttribute('data-kw')&&!keep?'<a class="btn" href="#" data-m="unplay">Remove from Keep watching</a>':'')+(a.hasAttribute('data-q')&&!keep?'<a class="btn" href="#" data-m="unq">Remove from Queue</a>':'')+'<a class="btn" href="#" data-m="nope">Not interested</a><a class="btn" href="#" data-m="snooze">Not now</a>'+(a.hasAttribute('data-sn')?'<a class="btn" href="#" data-m="unwatched">Mark as not watched</a>':'<a class="btn" href="#" data-m="watched">Mark as watched</a>')+'<a class="btn danger" href="#" data-m="never">Remove forever</a>'+'<a class="btn" href="#" '+(keep?'data-m="cancel"':'data-close')+'>Cancel</a></div>')+'</div>';
sh.classList.add('open');document.body.classList.add('lock');window.__menuBack=keep?putBack:null;
si.querySelector('.cf-m').addEventListener('click',function(ev){var m=ev.target.closest('[data-m]');if(!m)return;ev.preventDefault();ev.stopPropagation();var w=m.getAttribute('data-m');
if(w==='never'){if(!keep){window.__askForever(a);return;}if(!m.__sure){m.__sure=1;m.textContent='Press again to remove forever';return;}}
if(w==='watched'||w==='unwatched'){if(keep)putBack();else closeSheet();window.__watched(a,w);return;}if(keep){var t2=putBack();if((w==='nope'||w==='snooze'||w==='never')&&t2)window.__hideTile(t2,w);return;}
closeSheet();
if(w==='unq'){window.__unq(a);return;}if(w==='unplay'){window.__unplay(a);return;}
if(w==='back'){var k=a.getAttribute('data-t');fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:h==='never'?'never':'nope',k:k,on:false})}).then(function(r){return r.json()}).then(function(){[].slice.call(document.querySelectorAll('a.tile[data-t="'+k+'"]')).forEach(function(x){x.classList.add('gone');setTimeout(function(){x.style.display='none';},280);});toast('It is back');}).catch(function(){toast('No connection, try again');});return;}
window.__hideTile(a,w);});
if(TV&&window.__set)window.__set(si.querySelector('[data-m]'));};
// Phone: a small speech bubble right above the poster the finger is on. TV: the box in the middle (__askMenuTV).
window.__askHide=function(a){if(TV){window.__askMenuTV(a);return;}
var h=a.getAttribute('data-h'),k=a.getAttribute('data-t');var old=document.getElementById('hb');if(old)old.remove();
var w=document.createElement('div');w.id='hb';w.className='hb';
w.innerHTML='<div class="hb-x"></div><div class="hb-b">'+(h?'<a href="#" data-m="back">Bring it back</a>':(a.hasAttribute('data-q')?'<a href="#" data-m="top">Move to top of Queue</a>':'')+(a.hasAttribute('data-q')?'<a href="#" data-m="unq">Remove from Queue</a>':'')+(a.hasAttribute('data-kw')?'<a href="#" data-m="unplay">Remove from Keep watching</a>':'')+'<a href="#" data-m="nope">Not interested</a><a href="#" data-m="snooze">Not now</a>'+(a.hasAttribute('data-sn')?'<a href="#" data-m="unwatched">Mark as not watched</a>':'<a href="#" data-m="watched">Mark as watched</a>')+'<a href="#" class="dg" data-m="never">Remove forever</a>')+'<i></i></div>';
document.body.appendChild(w);document.body.classList.add('lock');
var bx=w.querySelector('.hb-b'),tip=bx.querySelector('i'),r=(a.querySelector('.pic')||a).getBoundingClientRect(),W=bx.offsetWidth,H=bx.offsetHeight,vw=document.documentElement.clientWidth;
var left=Math.max(12,Math.min(vw-W-12,r.left+r.width/2-W/2)),top=r.top-H-14,below=top<54;if(below)top=Math.min(r.bottom+14,window.innerHeight-H-24);
bx.style.left=left+'px';bx.style.top=top+'px';if(below)bx.classList.add('dn');tip.style.left=Math.max(22,Math.min(W-22,r.left+r.width/2-left))+'px';
function shut(){w.remove();if(!sh.classList.contains('open'))document.body.classList.remove('lock');}
w.addEventListener('click',function(ev){ev.preventDefault();ev.stopPropagation();var m=ev.target.closest('[data-m]');if(!m){shut();return;}var v=m.getAttribute('data-m');buzz();
if(v==='never'&&!m.__sure){m.__sure=1;m.textContent='Tap again to remove forever';return;}
shut();
if(v==='watched'||v==='unwatched'){window.__watched(a,v);return;}if(v==='unq'){window.__unq(a);return;}if(v==='unplay'){window.__unplay(a);return;}
if(v==='top'){fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:'top',k:k,on:true})}).then(function(r){return r.json()}).then(function(r){toast((r&&r.msg)||'Moved');setTimeout(function(){location.reload()},700);}).catch(function(){toast('No connection, try again');});return;}
if(v==='back'){fetch(BASE+'/api/act',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({a:h==='never'?'never':'nope',k:k,on:false})}).then(function(r){return r.json()}).then(function(){[].slice.call(document.querySelectorAll('a.tile[data-t="'+k+'"]')).forEach(function(x){x.classList.add('gone');setTimeout(function(){x.style.display='none';},280);});toast('It is back');}).catch(function(){toast('No connection, try again');});return;}
window.__hideTile(a,v);});};
var hl=null;function buzz(){try{if(navigator.vibrate)navigator.vibrate(12);if(!hl){hl=document.createElement('label');hl.setAttribute('aria-hidden','true');hl.style.cssText='position:fixed;left:-200px;top:0;opacity:0;pointer-events:none';var hi=document.createElement('input');hi.type='checkbox';hi.setAttribute('switch','');hl.appendChild(hi);document.body.appendChild(hl);}hl.click();}catch(e){}}
if(/[?&]hold=1/.test(location.search))setTimeout(function(){var h1=document.querySelector('.row a.tile[data-t]')||document.querySelector('a.tile[data-t]');if(h1)window.__askHide(h1);},400);
var lpT=0,lpX=0,lpY=0,lpA=null,lpDone=0;
document.addEventListener('touchstart',function(e){var a=e.target.closest('a.tile[data-t]');lpDone=0;if(!a||e.touches.length>1||document.body.classList.contains('arr'))return;lpA=a;lpX=e.touches[0].clientX;lpY=e.touches[0].clientY;clearTimeout(lpT);lpT=setTimeout(function(){lpT=0;lpDone=1;buzz();window.__askHide(lpA);},1000);},{passive:true});
document.addEventListener('touchmove',function(e){if(!lpT)return;var p=e.touches[0];if(Math.abs(p.clientX-lpX)>10||Math.abs(p.clientY-lpY)>10){clearTimeout(lpT);lpT=0;}},{passive:true});
document.addEventListener('touchend',function(){if(lpT){clearTimeout(lpT);lpT=0;}if(lpDone)buzz();},{passive:true});
document.addEventListener('touchcancel',function(){if(lpT){clearTimeout(lpT);lpT=0;}},{passive:true});
document.addEventListener('click',function(e){if(lpDone&&e.target.closest('a.tile[data-t]')){lpDone=0;e.preventDefault();e.stopPropagation();}},true);
document.addEventListener('contextmenu',function(e){if(e.target.closest('a.tile[data-t]'))e.preventDefault();});
[].forEach.call(document.querySelectorAll('.chips'),function(ch){var on=ch.querySelector('.chip.on');if(!on||ch.scrollWidth<=ch.clientWidth)return;var r=on.getBoundingClientRect(),cr=ch.getBoundingClientRect();ch.scrollLeft+=(r.left-cr.left)-(cr.width-r.width)/2;});
window.__rq=function(){fetch(location.href,{cache:'no-store'}).then(function(r){return r.text()}).then(function(h){var d=new DOMParser().parseFromString(h,'text/html');
 if(location.pathname.slice(-5)==='/list'){var nm=d.querySelector('main'),om=document.querySelector('main');if(nm&&om){om.innerHTML=nm.innerHTML;if(window.__fillWhere)window.__fillWhere(om);}return;}
 function q(doc){var hs=doc.querySelectorAll('section.row h2');for(var i=0;i<hs.length;i++)if(hs[i].textContent==='Queue')return hs[i].closest('section');return null;}
 var ns=q(d),os=q(document);if(os&&ns)os.replaceWith(ns);else if(os&&!ns)os.remove();else if(ns){var rows=document.querySelector('.rows');if(rows)rows.insertBefore(ns,rows.firstChild);}if(ns&&ns.isConnected&&window.__fillWhere)window.__fillWhere(ns);
}).catch(function(){});};
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-play]');if(!b)return;e.preventDefault();e.stopPropagation();if(b.__busy)return;b.__busy=1;var p=b.getAttribute('data-play').split(':');
fetch('/api/play?t='+p[0]+':'+p[1]+'&s='+p[2]).then(function(r){return r.json();}).then(function(r){b.__busy=0;if(!r||!r.ok){toast('Could not open that. Try again');return;}
if(r.page){if(window.OurScreenTV||(typeof TV!=='undefined'&&TV)){location.href='/tv'+r.page;}else{window.__rk('SHOW '+r.page);toast('Playing '+r.name+' on the TV');}return;}
var js=JSON.stringify(r),pre=r.pre?JSON.stringify({ok:true,p:r.p}):'';
if(window.OurScreenTV&&OurScreenTV.launch){window.__played=1;if(!OurScreenTV.launch(pre||js))toast('Could not open '+r.svc);else if(pre)setTimeout(function(){OurScreenTV.launch(js);},r.pre);return;}
if(typeof TV!=='undefined'&&TV){toast('Play works inside the Our Screen app on the Fire Stick');return;}
window.__rk('OPEN '+(pre||js));if(pre)setTimeout(function(){window.__rk('OPEN '+js);},r.pre);toast(r.how==='play'?'Playing '+r.name+' on '+r.svc:r.how==='title'?'Opening '+r.name+' on '+r.svc:r.how==='search'?'Opening '+r.svc+', searching for '+r.name:'Opening '+r.svc);
}).catch(function(){b.__busy=0;toast('Could not open that. Try again');});},true);
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-fresh]');if(!b)return;e.preventDefault();e.stopPropagation();
if(window.OurScreenTV&&OurScreenTV.fresh){toast(OurScreenTV.fresh());return;}
if(typeof TV!=='undefined'&&TV){toast('Fresh start works inside the Our Screen app on the Fire Stick');return;}
window.__rk('FRESH');},true);
if(typeof TV!=='undefined'&&TV){(function(){var born=Date.now(),Q='a[href],button,input';function sig(e){return e.getAttribute('data-play')||e.getAttribute('href')||e.getAttribute('data-rk')||'';}
var gone=0;function osBack(){if(gone||!(Date.now()-born>30000||window.__played))return;gone=1;try{var c=window.__cur&&window.__cur();if(c){var a=[].slice.call(document.querySelectorAll(Q));sessionStorage.setItem('os_keep',JSON.stringify({u:location.pathname+location.search,i:a.indexOf(c),s:sig(c),y:window.scrollY}));}}catch(e){}location.reload();}
document.addEventListener('visibilitychange',function(){if(!document.hidden)osBack();});window.__osBack=osBack;
function back(){try{var k=JSON.parse(sessionStorage.getItem('os_keep')||'null');sessionStorage.removeItem('os_keep');if(!k||k.u!==location.pathname+location.search||!window.__set)return;var a=[].slice.call(document.querySelectorAll(Q)),best=null,bd=1e9;if(k.s){for(var i=0;i<a.length;i++){if(sig(a[i])===k.s&&Math.abs(i-k.i)<bd){bd=Math.abs(i-k.i);best=a[i];}}}if(!best)best=a[k.i];if(best){window.scrollTo(0,k.y||0);window.__set(best);}}catch(e){}}
if(document.readyState==='complete')setTimeout(back,0);else window.addEventListener('load',function(){setTimeout(back,0);});})();}
(function(){var ws=null,q=[],told=0,rep=null,hush=0,ackAt=0;
function say(m){if(typeof toast==='function')toast(m);}
function open(){if(ws&&(ws.readyState===0||ws.readyState===1))return;try{ws=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/m/api/remote');}catch(e){ws=null;return;}
ws.onopen=function(){var x=q;q=[];for(var i=0;i<x.length;i++)ws.send(x[i]);};
ws.onmessage=function(e){var d=e.data;if(d==='st:on'||d==='st:off'){window.__pwHeard=1;var on=d==='st:on',nw=on?'on':'off',was=document.documentElement.getAttribute('data-tvst');document.documentElement.setAttribute('data-tvst',nw);if(window.__pwAt&&Date.now()-window.__pwAt<30000&&was!==nw){window.__pwAt=0;say(on?'TV is on':'TV is off');}return;}if(typeof d==='string'&&d.indexOf('say:')===0)window.__pwHeard=1;if(e.data==='tv:0'){document.documentElement.removeAttribute('data-tvst');var n=Date.now();if(!hush&&n-told>4000){told=n;say('The Fire Stick is not answering. Is the TV on?');}}else if(e.data==='ack:tv'){ackAt=Date.now();}else if(typeof e.data==='string'&&e.data.indexOf('say:')===0){say(e.data.slice(4));}};
var me=ws;ws.onclose=function(){if(ws===me)ws=null;};ws.onerror=function(){try{me.close();}catch(e){}if(ws===me)ws=null;};}
document.addEventListener('visibilitychange',function(){if(document.hidden||!ws)return;var o=ws;ws=null;try{o.close();}catch(e){}open();});
function send(k){hush=k.indexOf('FIND')===0?1:0;if(ws&&ws.readyState===1){ws.send(k);return;}q.push(k);if(q.length>4)q.shift();open();}
window.__rk=send;
function stop(){if(rep){clearTimeout(rep);rep=null;}}
document.addEventListener('pointerdown',function(e){var b=e.target.closest&&e.target.closest('[data-rk]');if(!b)return;var k=b.getAttribute('data-rk');send(k);stop();if(k==='VOLUP'||k==='VOLDOWN'){rep=setTimeout(function again(){send(k);rep=setTimeout(again,170);},450);}},true);
document.addEventListener('pointerup',stop,true);document.addEventListener('pointercancel',stop,true);
document.addEventListener('click',function(e){if(!e.target.closest)return;if(e.target.closest('[data-rk]')){e.preventDefault();e.stopPropagation();return;}if(e.target.closest('[data-remote]'))open();},true);
var tq=null;
document.addEventListener('click',function(e){if(!e.target.closest)return;var k=e.target.closest('[data-kb]');if(k){e.preventDefault();e.stopPropagation();var c=k.closest('.rmc'),i=c&&c.querySelector('.rm-type input');if(!i)return;if(c.classList.toggle('typing')){i.focus();open();}else{i.blur();}return;}var x=e.target.closest('[data-kbx]');if(x){e.preventDefault();e.stopPropagation();var j=x.parentNode.querySelector('input');j.value='';x.parentNode.classList.remove('has');clearTimeout(tq);send('TYPE');j.focus();}},true);
document.addEventListener('input',function(e){var i=e.target;if(!i||!i.matches||!i.matches('.rm-type input'))return;i.parentNode.classList.toggle('has',!!i.value);clearTimeout(tq);tq=setTimeout(function(){send('TYPE '+i.value);},90);},true);
document.addEventListener('keydown',function(e){var i=e.target;if(e.key!=='Enter'||!i||!i.matches||!i.matches('.rm-type input'))return;e.preventDefault();clearTimeout(tq);send('TYPE '+i.value);i.blur();var v=i.value.trim(),t0=Date.now();if(v)setTimeout(function(){if(ackAt>=t0)return;if(window.__close)window.__close();location.href=BASE+'/search?q='+encodeURIComponent(v);},1300);},true);
if(location.pathname.indexOf('/m')===0){var fq=null,findSay=function(v){try{sessionStorage.setItem('os_find',v);}catch(x){}send('FIND '+v);};
document.addEventListener('input',function(e){var i=e.target;if(!i||!i.matches||!i.matches('main .sbox input'))return;clearTimeout(fq);fq=setTimeout(function(){findSay(i.value);},150);},true);
var fi=document.querySelector('main .sbox input');if(fi&&fi.value){var fl='';try{fl=sessionStorage.getItem('os_find')||'';}catch(x){}if(fl!==fi.value)findSay(fi.value);}}
var kbm=location.search.match(/[?&]kb=([^&]*)/);if(kbm){var c0=document.querySelector('.sheet .rmc'),i0=c0&&c0.querySelector('.rm-type input');if(i0){c0.classList.add('typing');i0.value=decodeURIComponent(kbm[1]);i0.parentNode.classList.toggle('has',!!i0.value);}}
var sx=0,sy=0,moved=0,t0=0,on=0,ht=0,held=0,far=0;
document.addEventListener('touchstart',function(e){var p=e.target.closest&&e.target.closest('[data-rpad]');if(!p){on=0;return;}on=1;moved=0;far=0;sx=e.touches[0].clientX;sy=e.touches[0].clientY;t0=Date.now();open();held=0;clearTimeout(ht);ht=setTimeout(function(){if(on&&!moved&&far<=20){held=1;send('HOLD');}},1000);},{passive:true});
document.addEventListener('touchmove',function(e){if(!on)return;var x=e.touches[0].clientX,y=e.touches[0].clientY,dx=x-sx,dy=y-sy,ax=Math.abs(dx),ay=Math.abs(dy);if(Math.max(ax,ay)>far)far=Math.max(ax,ay);if(ax<45&&ay<45)return;clearTimeout(ht);send(ax>ay?(dx>0?'RIGHT':'LEFT'):(dy>0?'DOWN':'UP'));moved=1;sx=x;sy=y;},{passive:true});
document.addEventListener('touchend',function(){if(!on)return;on=0;clearTimeout(ht);if(held){held=0;buzz();return;}if(!moved&&far<=12&&Date.now()-t0<400)send('OK');},{passive:true});
})();
(function(){var dot=null;function pos(p,t){var r=p.getBoundingClientRect();dot.style.left=(t.clientX-r.left)+'px';dot.style.top=(t.clientY-r.top)+'px';}
document.addEventListener('touchstart',function(e){var p=e.target.closest&&e.target.closest('.rm-pad');if(!p)return;if(dot)dot.remove();dot=document.createElement('i');dot.className='rm-dot';p.appendChild(dot);pos(p,e.touches[0]);},{passive:true});
document.addEventListener('touchmove',function(e){if(!dot||!dot.parentNode)return;pos(dot.parentNode,e.touches[0]);},{passive:true});
document.addEventListener('touchend',function(){if(dot){dot.remove();dot=null;}},{passive:true});})();
(function(){var sa=navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);if(!sa)return;document.documentElement.classList.add('sa');var home='/m';
try{if(!sessionStorage.getItem('os_s')){sessionStorage.setItem('os_s','1');if(location.pathname!==home||location.search){location.replace(home);return;}}}catch(e){}
var hid=0;document.addEventListener('visibilitychange',function(){if(document.hidden){hid=Date.now();}else if(hid&&Date.now()-hid>1000){hid=0;var rm=0;try{rm=localStorage.getItem('os_rm')==='1';}catch(e){}if(!rm)location.replace(home);}});
window.addEventListener('pageshow',function(e){if(e.persisted){var rm=0;try{rm=localStorage.getItem('os_rm')==='1';}catch(e2){}if(!rm)location.replace(home);}});})();
(function(){if(typeof TV!=='undefined'&&TV)return;var G=1.25,M=1.5,F=0.97;var st=document.createElement('style');st.textContent='.rl:not(.ngrid){touch-action:pan-y;scroll-snap-type:none}';document.head.appendChild(st);var rl=null,sx=0,sy=0,sl=0,lx=0,lt=0,v=0,drag=0,raf=0,last=0;document.addEventListener('touchstart',function(e){cancelAnimationFrame(raf);var r=e.target.closest&&e.target.closest('.rl');if(!r||r.classList.contains('ngrid')||document.body.classList.contains('arr')||e.touches.length>1){rl=null;return;}rl=r;var t=e.touches[0];sx=lx=t.clientX;sy=t.clientY;sl=r.scrollLeft;lt=Date.now();v=0;drag=0;},{passive:true});document.addEventListener('touchmove',function(e){if(!rl)return;var t=e.touches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(!drag){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;if(Math.abs(dy)>=Math.abs(dx)){rl=null;return;}drag=1;}var now=Date.now(),dt=Math.max(1,now-lt);v=0.7*((t.clientX-lx)/dt)+0.3*v;lx=t.clientX;lt=now;rl.scrollLeft=sl-dx*G;},{passive:true});document.addEventListener('touchend',function(){if(!rl){return;}var r=rl;rl=null;if(!drag)return;last=Date.now();if(Date.now()-lt>120)v=0;var vel=-v*16*M;function step(){vel*=F;if(Math.abs(vel)<0.6)return;var b4=r.scrollLeft;r.scrollLeft=b4+vel;if(r.scrollLeft===b4)return;raf=requestAnimationFrame(step);}raf=requestAnimationFrame(step);},{passive:true});document.addEventListener('click',function(e){if(Date.now()-last<350&&e.target.closest&&e.target.closest('.rl')){e.preventDefault();e.stopPropagation();}},true);window.__rlSwipe=1;})();
document.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.chips a.chip.txt');if(!a||(a.getAttribute('href')||'').indexOf('/search?q=')<0)return;Array.prototype.forEach.call(a.parentNode.querySelectorAll('.chip.on'),function(x){x.classList.remove('on');});a.classList.add('on');},true);
document.addEventListener('input',function(e){var i=e.target;if(i&&i.matches&&i.matches('.sbox input')){var f=i.closest('.sbox');if(f)f.classList.toggle('has',!!i.value);}},true);document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sx]');if(!b)return;e.preventDefault();var f=b.closest('.sbox'),i=f&&f.querySelector('input');if(!i)return;i.value='';f.classList.remove('has');i.focus();i.dispatchEvent(new Event('input',{bubbles:true}));var r=document.querySelector('.rows.sr');if(r){r.innerHTML='';var cr=r.nextElementSibling;if(cr&&cr.classList.contains('credit'))cr.parentNode.removeChild(cr);}var sb=document.querySelector('.chips a.chip.txt[href*="/search?q="]');if(sb){var ch=sb.parentNode;ch.classList.add('sgw');ch.scrollLeft=0;Array.prototype.forEach.call(ch.querySelectorAll('.chip.on'),function(x){x.classList.remove('on');});}try{history.replaceState(null,'',f.getAttribute('action'));}catch(x){}});
document.addEventListener('pointerdown',function(e){if(typeof TV!=='undefined'&&TV)return;var b=e.target.closest&&e.target.closest('.rm-pw');if(!b)return;b.classList.remove('hit');void b.offsetWidth;b.classList.add('hit');setTimeout(function(){b.classList.remove('hit');},900);window.__pwAt=Date.now();window.__pwHeard=0;setTimeout(function(){if(!window.__pwHeard&&typeof toast==='function')toast('Power pressed. Give the TV a few seconds.');},1500);},true);
document.addEventListener('click',function(e){if(typeof TV!=='undefined'&&TV)return;var o=e.target.closest&&e.target.closest('p.ov');if(!o)return;if(o.classList.contains('open')||o.scrollHeight>o.clientHeight+2){e.preventDefault();e.stopPropagation();o.classList.toggle('open');}},true);
setTimeout(function(){try{var seen={},ks=[];var ts=document.querySelectorAll('a.tile[data-t]');for(var i=0;i<ts.length&&ks.length<40;i++){var k=ts[i].getAttribute('data-t')||'';if(seen[k]||!/^(movie|tv):[0-9]+$/.test(k))continue;seen[k]=1;var cp=ts[i].querySelector('.cap');var tt=cp?cp.textContent:'';if(tt)ks.push({k:k,t:tt});}if(ks.length)fetch(BASE+'/api/jwwarm',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(ks)}).catch(function(){});}catch(e){}},2500);
`;

// ---------- taste: suggestions from what you own and love ----------
const unpackR = (a) => ({ kind: a[0], id: a[1], title: a[2], name: a[2], poster_path: a[3] || null, backdrop_path: a[4] || null, release_date: a[5], first_air_date: a[5], genre_ids: a[6] ? String(a[6]).split('.').map(Number) : [], original_language: a[7], origin_country: a[8] ? String(a[8]).split('.') : [], vote_count: a[9] });
async function seedRecs(env, kind, id) {
  const d = await tmdb(env, '/' + kind + '/' + id + '/recommendations', { language: 'en-US' }).catch(() => null);
  if (!d) return null;
  return (d.results || []).filter((x) => !x.adult).slice(0, 20).map((x) => [x.media_type || kind, x.id, nameOf(x) || '', x.poster_path || '', x.backdrop_path || '', x.release_date || x.first_air_date || '', (x.genre_ids || []).join('.'), x.original_language || '', (x.origin_country || []).join('.'), x.vote_count || 0]);
}
async function provIds(env, kind, id) {
  const d = await tmdb(env, '/' + kind + '/' + id + '/watch/providers').catch(() => null);
  if (!d) return null;
  const us = (d.results || {}).US || {}, ids = [];
  for (const t of ['flatrate', 'ads', 'free']) for (const p of us[t] || []) if (!ids.includes(p.provider_id)) ids.push(p.provider_id);
  return ids;
}
const mineOf = (ids) => { const m = []; for (const pid of ids || []) { const s = svcByProvider(pid); if (s && !m.includes(s.id)) m.push(s.id); } return m.sort((a, b) => SERVICES.findIndex((s) => s.id === a) - SERVICES.findIndex((s) => s.id === b)); };
// "Not interested" teaches the rows (18 Dec 2026). A title that TMDB lists as similar to two or more titles this household turned down
// is left out, unless two or more of their own titles (hearts, Queue, purchases) point to it. Their own titles are never left out.
// cache = the look-alike lists kept in D1 (recs). mine = true on a phone: only that person's no's count (plus the TV's and
// "Remove forever"); on the TV everybody's count.
function nopeVeto(env, cache, mine) {
  const S = env.S, u = S.u || 'tv';
  const tally = (keys) => { const m = new Map(); for (const k of keys) for (const a of cache.get(k) || []) { const ck = a[0] + ':' + a[1]; m.set(ck, (m.get(ck) || 0) + 1); } return m; };
  const negs = [...new Set([...S.never.keys(), ...Object.keys(S.nope || {}).filter((w) => !mine || w === u || w === 'tv').flatMap((w) => [...S.nope[w].keys()])])].filter((k) => /^(movie|tv):[0-9]+$/.test(k));
  const negN = tally(negs);
  if (!negN.size) return () => false;
  const own = new Set([...(env.OWN || []).map((x) => x.kind + ':' + x.id), ...Object.values(S.loved || {}).flatMap((m) => [...m.keys()]), ...S.our.keys()].filter((k) => !S.hide.has(k)));
  const posN = tally(own);
  return (ck) => !own.has(ck) && (negN.get(ck) || 0) >= 2 && (posN.get(ck) || 0) < 2;
}
async function recsCache(env) {
  const m = new Map();
  for (const r of ((await env.DB.prepare('SELECT kind,tid,data FROM recs').all().catch(() => null)) || {}).results || []) { try { m.set(r.kind + ':' + r.tid, JSON.parse(r.data)); } catch (e) {} }
  return m;
}
async function taste(c, budget) {
  budget = budget || { recs: 6, prov: 12 };
  const env = c.env, S = env.S, db = env.DB, u = S.u || 'tv';
  const seeds = new Map();
  const add = (kind, id, title, wMe, wTwo) => { const k = kind + ':' + id; if (S.hide.has(k)) return; const s = seeds.get(k) || { k, title, me: 0, two: 0 }; s.me += wMe; s.two += wTwo; seeds.set(k, s); };
  for (const x of env.OWN || []) add(x.kind, x.id, nameOf(x), 3, 3);
  // Hearts count most (18 Dec 2026): your own 8, hearts given on the TV 6 (and every heart 6 when the TV asks), another person's 2,
  // and a heart younger than 14 days counts one and a half times. Purchases 3, Queue 2.
  for (const who of Object.keys(S.loved)) for (const r of S.loved[who].values()) add(r.kind, r.tid, r.title, (who === u ? 8 : who === 'tv' || u === 'tv' ? 6 : 2) * (Date.now() - r.at < 14 * 864e5 ? 1.5 : 1), 6);
  for (const r of S.our.values()) add(r.kind, r.tid, r.title, 2, 2.5);
  for (const r of S.together.values()) add(r.kind, r.tid, r.title, 2, 2);
  const negs = [...new Set([...S.never.keys(), ...Object.values(S.nope || {}).flatMap((m) => [...m.keys()])])].filter((k) => /^(movie|tv):[0-9]+$/.test(k));
  const rows = (await db.prepare('SELECT kind,tid,data FROM recs').all()).results || [];
  const cache = new Map();
  for (const r of rows) { try { cache.set(r.kind + ':' + r.tid, JSON.parse(r.data)); } catch (e) {} }
  const order = [...seeds.values()].sort((a, b) => b.me + b.two - a.me - a.two).map((s) => s.k);
  const missing = order.concat(negs).filter((k) => !cache.has(k)).slice(0, budget.recs);
  const got = await Promise.all(missing.map((k) => seedRecs(env, k.split(':')[0], k.split(':')[1])));
  const ins = [];
  missing.forEach((k, i) => { if (!got[i]) return; cache.set(k, got[i]); ins.push(db.prepare('INSERT OR REPLACE INTO recs (kind,tid,at,data) VALUES (?1,?2,?3,?4)').bind(k.split(':')[0], +k.split(':')[1], Date.now(), JSON.stringify(got[i]))); });
  if (ins.length) await db.batch(ins);
  const meta = new Map();
  for (const r of ((await db.prepare('SELECT k,g FROM meta').all().catch(() => null)) || {}).results || []) meta.set(r.k, r.g ? String(r.g).split('.').map(Number) : []);
  const lean = (mine) => {
    const Lk = new Map(), Dk = new Map();
    const tally = (m, keys) => { for (const k of keys) for (const g of meta.get(k) || []) m.set(g, (m.get(g) || 0) + 1); };
    for (const w of Object.keys(S.loved)) if (!mine || w === u || w === 'tv') tally(Lk, S.loved[w].keys());
    tally(Lk, S.our.keys()); tally(Lk, S.together.keys());
    tally(Dk, S.never.keys());
    for (const w of Object.keys(S.nope || {})) if (!mine || w === u || w === 'tv') tally(Dk, S.nope[w].keys());
    const f = new Map();
    for (const [g, d] of Dk) { if (d < 2) continue; const p = (d + 1) / (d + (Lk.get(g) || 0) + 2); if (p > 0.5) f.set(g, 1 - (p - 0.5) * 1.4); }
    return f;
  };
  const LEAN = { me: lean(true), two: lean(false) };
  const bad = (ck) => seeds.has(ck) || S.hide.has(ck) || (env.OWNSET && env.OWNSET.has(ck));
  const VETO = { me: nopeVeto(env, cache, true), two: nopeVeto(env, cache, false) };
  const score = (field) => {
    const sc = new Map();
    for (const s of seeds.values()) {
      const w = s[field], list = cache.get(s.k);
      if (!w || !list) continue;
      list.forEach((a, i) => {
        const ck = a[0] + ':' + a[1];
        if (bad(ck) || sc.get(ck) === null) return;
        let e = sc.get(ck);
        if (!e) { const x = unpackR(a); if (!x.poster_path || !okOrigin(x, env)) { sc.set(ck, null); return; } e = { ck, x, v: 0, n: 0, by: [] }; sc.set(ck, e); }
        e.v += w * (1 - i / 30); e.n++;
        if (e.by.length < 3) e.by.push(s.title);
      });
    }
    for (const nk of negs) { const list = cache.get(nk); if (!list) continue; list.forEach((a, i) => { const e = sc.get(a[0] + ':' + a[1]); if (e) e.v -= 2 * (1 - i / 30); }); }
    return [...sc.values()].filter((e) => e && e.v > 0 && !VETO[field](e.ck)).map((e) => ({ ...e, v: e.v * (1 + 0.5 * Math.min(e.n - 1, 4)) * (e.n >= 2 ? 1 : 0.6) * Math.min(1, ...(e.x.genre_ids || []).map((g) => LEAN[field].get(g) || 1)) })).sort((a, b) => b.v - a.v);
  };
  const TGi = S.u && (likesOf(S.u).length || avoidsOf(S.u).length) ? await tasteGenres(env).catch(() => null) : null;
  const me = c.u ? score('me').filter((e) => !(e.x.genre_ids || []).some((g) => avoidsOf(S.u).includes(g))).map((e) => (TGi ? { ...e, v: e.v * (1 + Math.max(0, fitG(TGi, e.x.genre_ids || []))) } : e)).sort((a, b) => b.v - a.v) : [], two = score('two').filter((e) => !notTwo(e));
  function notTwo(e) { const g = e.x.genre_ids || []; return Object.values(S.nope || {}).some((m) => m.has(e.ck)) || g.some((x) => avoidsOf(null).includes(x)); }
  let bseed = null, blabel = '';
  const myLoves = c.u ? [...(S.loved[c.u] || new Map()).values()] : Object.values(S.loved).flatMap((m) => [...m.values()]);
  myLoves.sort((a, b) => b.at - a.at);
  if (myLoves[0]) { bseed = myLoves[0].kind + ':' + myLoves[0].tid; blabel = 'Because you loved ' + myLoves[0].title; }
  else if ((env.OWN || []).length) { const o = env.OWN[Math.floor(Date.now() / 864e5) % env.OWN.length]; bseed = o.kind + ':' + o.id; blabel = 'Because you own ' + nameOf(o); }
  const bl = bseed && cache.get(bseed) ? cache.get(bseed).map((a) => ({ ck: a[0] + ':' + a[1], x: unpackR(a) })).filter((e) => !bad(e.ck) && e.x.poster_path && okOrigin(e.x, env)) : [];
  const want = [...new Set([...me.slice(0, 40), ...two.slice(0, 40), ...bl].map((e) => e.ck))];
  const pmap = new Map();
  for (let i = 0; i < want.length; i += 90) {
    const part = want.slice(i, i + 90);
    const q = 'SELECT k,at,data FROM prov WHERE k IN (' + part.map((_, j) => '?' + (j + 1)).join(',') + ')';
    const r = (await db.prepare(q).bind(...part).all()).results || [];
    for (const x of r) if (Date.now() - x.at < 7 * 864e5) { try { pmap.set(x.k, JSON.parse(x.data)); } catch (e) {} }
  }
  const need = want.filter((k) => !pmap.has(k)).slice(0, budget.prov);
  const pg = await Promise.all(need.map((k) => provIds(env, k.split(':')[0], k.split(':')[1])));
  const pins = [];
  need.forEach((k, i) => { if (!pg[i]) return; pmap.set(k, pg[i]); pins.push(db.prepare('INSERT OR REPLACE INTO prov (k,at,data) VALUES (?1,?2,?3)').bind(k, Date.now(), JSON.stringify(pg[i]))); });
  if (pins.length) await db.batch(pins);
  await jwmLoad(env);
  const mo = (k) => jwFix({ mine: mineOf(pmap.get(k)), other: [] }, k).mine;
  const pick = (list, n) => list.filter((e) => mo(e.ck).length).slice(0, n).map((e) => ({ ...e.x, svc: mo(e.ck)[0] }));
  return { veto: VETO[c.u ? 'me' : 'two'], forMe: pick(me, 20), forTwo: pick(two, 20), because: { label: blabel, items: pick(bl, 20) }, seeds: seeds.size, cached: cache.size, missing: order.filter((k) => !cache.has(k)).length, provNeed: want.filter((k) => !pmap.has(k)).length };
}

const PLAY_PKG = { netflix: 'com.netflix.ninja', hbomax: 'com.hbo.hbonow', hulu: 'com.hulu.plus', appletv: 'com.apple.atve.amazon.appletv', prime: 'com.amazon.firebat', paramount: 'com.cbs.ott', peacock: 'com.peacock.peacockfiretv', britbox: 'com.britbox.us.firetv', disney: 'com.disney.disneyplus', pbs: 'com.pbs.video' };
async function wikiIds(env, kind, id) {
  const k = 'wd:' + kind + ':' + id;
  let row = null;
  try { row = await env.DB.prepare('SELECT v, at FROM links WHERE k = ?').bind(k).first(); } catch (e) {}
  if (row && Date.now() - row.at < (row.v === '{}' ? 3 : 30) * 864e5) return JSON.parse(row.v);
  const q = 'SELECT ?p ?v WHERE { ?item wdt:' + (kind === 'movie' ? 'P4947' : 'P4983') + ' "' + id + '" . VALUES ?p { wdt:P1874 wdt:P6466 wdt:P6467 wdt:P8298 wdt:P13902 wdt:P9586 wdt:P9751 } ?item ?p ?v }';
  const out = {};
  try {
    const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'user-agent': 'OurScreen/0.1 (private household tool)', accept: 'application/sparql-results+json' } });
    if (!r.ok) throw new Error('wikidata ' + r.status);
    const j = await r.json();
    for (const b of j.results.bindings) { const p = b.p.value.split('/').pop(), v = b.v.value; if (!out[p] || (p === 'P8298' && out[p].indexOf('urn:') >= 0 && v.indexOf('urn:') < 0)) out[p] = v; }
  } catch (e) { return row ? JSON.parse(row.v) : {}; }
  try { await env.DB.prepare('INSERT OR REPLACE INTO links (k, v, at) VALUES (?, ?, ?)').bind(k, JSON.stringify(out), Date.now()).run(); } catch (e) {}
  return out;
}
const playSlug = (s) => s.toLowerCase().replace(/&/g, ' and ').replace(/['’.:!?,]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const NEWS_LIVE = {
  cbsla: { pluto: '5dc481cda1d430000948a1b4' }, cbsnews: { pluto: '5a6b92f6e22a617379789618' }, abcnews: { pluto: '6508be683a0d700008c534e4' },
  bbcnews: { pluto: '65d92a8c8b24c80008e285c0' }, nbcnews: { pluto: '5df97894467dfa00091c873c' }, livenow: { pluto: '63d025db4e83e700086eaa96' },
  nbcla: { pluto: '65790cda6e4f6a0008768764' }, fox11: { pluto: '667f2c7b22acab0008b7072b' }, bloomberg: { pluto: '54ff7ba69222cb1c2624c584' },
  skynews: { pluto: '55b285cd2665de274553d66f' }, abc7: { p: 'com.abclocal.kabc.tv.amazon', k: [{ w: 6000, key: 'ENTER', quiet: 0, act: 'com.disney.activity.home.HomeActivity', fid: 'regularStackedCardParent', fw: 1000 }, { w: 3000, key: 'ENTER', quiet: 0, act: 'com.disney.activity.home.HomeActivity', fid: 'regularStackedCardParent', fw: 1000 }, { w: 3000, key: 'ENTER', quiet: 0, act: 'com.disney.activity.home.HomeActivity', fid: 'regularStackedCardParent', fw: 1000 }, { w: 3000, key: 'ENTER', quiet: 0, act: 'com.disney.activity.home.HomeActivity', fid: 'regularStackedCardParent', fw: 1000 }] },
  ktla: { p: 'com.ktla' },
  dr: { page: '/live/dr' }, tv2nord: { page: '/live/tv2nord' },
  youtube: { p: 'com.amazon.firetv.youtube' },
};
const PLAY_PRESS_OK = []; // was ['hulu', 'disney', 'hbomax', 'britbox', 'pbs']
async function hboNew(env, old) {
  const k = 'hbo:' + old;
  try { const row = await env.DB.prepare('SELECT v FROM links WHERE k = ?').bind(k).first(); if (row) return row.v; } catch (e) {}
  let v = '';
  try {
    const r = await fetch('https://play.hbomax.com/' + old, { redirect: 'manual', headers: { 'user-agent': 'OurScreen/0.1 (private household tool)' } });
    const m = (r.headers.get('location') || '').match(/hbomax\.com\/([a-z-]+\/[0-9a-f-]{36})/);
    if (m) v = m[1];
  } catch (e) { return ''; }
  if (v) { try { await env.DB.prepare('INSERT OR REPLACE INTO links (k, v, at) VALUES (?, ?, ?)').bind(k, v, Date.now()).run(); } catch (e) {} }
  return v;
}
const TYPE_MAP = {
  'com.amazon.firebat': { d: 'https://app.primevideo.com/search?phrase={q}' },
  'com.amazon.avod': { d: 'https://app.primevideo.com/search?phrase={q}' },
  'com.disney.disneyplus': { d: 'https://www.disneyplus.com/search?q={q}' },
  'com.britbox.us.firetv': { a: 'android.intent.action.SEARCH', x: { query: '{q}' }, f: 0x8000 },
  'com.cbs.ott': { grid: { space: 0, del: 1, ph: 'search' } },
  'com.amazon.firetv.youtube': { d: 'youtube://search?query={q}', pausedOk: true }, // pausedOk: its search screen keeps an old paused video behind it
};
// Fills in the genres of titles that were saved before the taste learning existed. Up to 30 per call.
async function learnMeta(env) {
  const db = env.DB;
  const rows = (await db.prepare("SELECT DISTINCT i.kind, i.tid FROM items i LEFT JOIN meta m ON m.k = i.kind || ':' || i.tid WHERE m.k IS NULL AND (i.list IN ('never','our','together') OR i.list LIKE 'loved:%' OR i.list LIKE 'nope:%') LIMIT 30").all()).results || [];
  const got = await Promise.all(rows.map((r) => tmdb(env, '/' + r.kind + '/' + r.tid, { language: 'en-US' }).catch(() => null)));
  const ins = [];
  rows.forEach((r, i) => { if (got[i]) ins.push(db.prepare('INSERT OR REPLACE INTO meta (k,g,at) VALUES (?1,?2,?3)').bind(r.kind + ':' + r.tid, (got[i].genres || []).map((g) => g.id).join('.'), Date.now())); });
  if (ins.length) await db.batch(ins);
  return new Response(JSON.stringify({ filled: ins.length, asked: rows.length }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
}
// Paramount+ and Peacock: no public way to look up a title's own page, so Play opens the app (see apiPlay).
const pplusUrl = async () => null;
const peacockId = async () => null;
async function primeAsin(env, kind, id) {
  const key = 'pv:' + kind + ':' + id;
  const had = await env.DB.prepare('SELECT v, at FROM links WHERE k=?1').bind(key).first().catch(() => null);
  if (had && (had.v || Date.now() - had.at < 3 * 864e5)) return had.v || null;
  const q = 'SELECT ?v WHERE { ?item wdt:' + (kind === 'movie' ? 'P4947' : 'P4983') + ' "' + id + '" . ?item wdt:P8055 ?v }';
  const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'user-agent': 'OurScreen/0.1 (private household tool)', accept: 'application/sparql-results+json' } });
  if (!r.ok) return null;
  const j = await r.json();
  const hit = (((j.results || {}).bindings) || []).map((x) => x.v.value).find((v) => /^B0[0-9A-Z]{8}$/.test(v)) || '';
  await env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind(key, hit, Date.now()).run().catch(() => {});
  return hit || null;
}
async function hboShow(env, kind, id, name) {
  const key = 'hbs:' + kind + ':' + id;
  const had = await env.DB.prepare('SELECT v, at FROM links WHERE k=?1').bind(key).first().catch(() => null);
  if (had && (had.v || Date.now() - had.at < 2 * 864e5)) return had.v;
  let v = '';
  const slug = String(name || '').toLowerCase().replace(/&/g, 'and').replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const tries = slug ? [slug, slug.indexOf('the-') === 0 ? slug.slice(4) : 'the-' + slug] : [];
  for (const sl of tries) {
    const rr = await fetch('https://www.hbo.com/' + sl + '/', { redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' } }).catch(() => null);
    const m = ((rr && rr.headers.get('location')) || '').match(/hbomax\.com\/show\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/);
    if (m) { v = 'show/' + m[1]; break; }
  }
  await env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind(key, v, Date.now()).run().catch(() => {});
  return v;
}
const jwLink = async () => null;
async function apiPlay(env, url) {
  const J = (o) => new Response(JSON.stringify(o), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
  const nw = (url.searchParams.get('t') || '').match(/^news:([a-z0-9]+)$/);
  if (nw) {
    const ch = NEWS_LIVE[nw[1]], n = BASE_NEWS.concat(EXTRA_NEWS).find((x) => x.id === nw[1]);
    if (!ch || !n) return J({ ok: false });
    if (ch.page) return J({ ok: true, name: n.name, live: 1, p: APP_ID, svc: 'Our Screen', page: ch.page, how: 'page' });
    return J(Object.assign({ ok: true, name: n.name, live: 1 }, ch.pluto ? { p: 'tv.pluto.android', svc: 'Pluto TV', d: 'https://pluto.tv/us/live-tv/' + ch.pluto, f: 0x8000, how: 'play' } : { p: ch.p, svc: n.name, how: 'app' }, ch.k ? { k: ch.k } : {}));
  }
  // A YouTube video by its id (search, My YouTube list, recently watched): the exact video in the YouTube app.
  const yvq = url.searchParams.get('t') || '';
  if (yvq.indexOf('yv:') === 0) {
    const vid = yvq.slice(3);
    if (!ytOk(vid)) return J({ ok: false });
    return J({ ok: true, name: 'the video', p: 'com.amazon.firetv.youtube', svc: 'YouTube', d: 'https://www.youtube.com/watch?v=' + vid, f: 0x24000000, how: 'play' });
  }
  // A Formula 1 session (Shows page): Apple TV opens on that session's own page.
  const f1q = url.searchParams.get('t') || '';
  if (f1q.indexOf('f1:umc.cse.') === 0) {
    const f1 = await f1Weekend(env).catch(() => null), ev = f1 && (f1.ev || []).find((x) => x.id === f1q.slice(3));
    if (!ev) return J({ ok: false });
    return J({ ok: true, name: ev.ft, p: PLAY_PKG.appletv, svc: 'Apple TV', d: ev.u, how: 'play' });
  }
  // A tile in "YouTube recently watched": the exact video when its id is known, else YouTube's own search for its title.
  const yw = (url.searchParams.get('t') || '').match(/^yt:(\d+)$/);
  if (yw) {
    const r = await env.DB.prepare("SELECT title, extra FROM items WHERE list='ytw' AND kind='yt' AND tid=?1").bind(+yw[1]).first();
    if (!r) return J({ ok: false });
    const ex = xj(r.extra);
    return J({ ok: true, name: r.title, p: 'com.amazon.firetv.youtube', svc: 'YouTube', d: ex.vid ? 'https://www.youtube.com/watch?v=' + ex.vid : 'youtube://search?query=' + encodeURIComponent(r.title), f: 0x24000000, how: ex.vid ? 'play' : 'search' });
  }
  const m = (url.searchParams.get('t') || '').match(/^(movie|tv):(\d+)$/);
  const sid = url.searchParams.get('s') || '';
  const pkg = PLAY_PKG[sid];
  if (!m || !pkg) return J({ ok: false });
  const kind = m[1], id = m[2], tv = kind === 'tv';
  const [d, ids] = await Promise.all([tmdb(env, '/' + kind + '/' + id).catch(() => ({})), wikiIds(env, kind, id)]);
  const name = nameOf(d) || '';
  const q = encodeURIComponent(name);
  let hbo = sid === 'hbomax' ? (ids.P8298 || '') : '';
  if (hbo.indexOf('urn:') >= 0) hbo = await hboNew(env, hbo);
  let o = null;
  if (sid === 'netflix' && ids.P1874) o = { n: 'com.netflix.ninja/.MainActivity', d: 'http://www.netflix.com/watch/' + ids.P1874, f: 0x10808000, x: { source: '30' }, how: 'play' }; // starts the video straight away (the old show-page link was netflix://title/ID with extra amzn_deeplink_data, flags 0x10000020)
  else if (sid === 'hulu' && (tv ? ids.P6467 : ids.P6466)) o = { d: 'https://www.hulu.com/' + (tv ? 'series/' + ids.P6467 : 'movie/' + ids.P6466), how: 'title' };
  else if (sid === 'hbomax' && /^[a-z-]+\/[0-9a-f-]{36}$/.test(hbo)) o = { d: 'https://play.hbomax.com/' + hbo, how: 'title' };
  else if (sid === 'disney' && ids.P13902) o = { d: 'https://www.disneyplus.com/browse/' + ids.P13902, how: 'title' };
  else if (sid === 'appletv' && (tv ? ids.P9751 : ids.P9586)) o = { d: 'https://tv.apple.com/us/' + (tv ? 'show/' + ids.P9751 : 'movie/' + ids.P9586) + '?action=play', how: 'play' }; // ?action=play starts the video; without it Apple TV stops at the show page
  else if (sid === 'britbox' && name) o = { a: 'android.intent.action.SEARCH', x: { query: name }, f: 0x8000, how: 'title' }; // f = start over: BritBox ignores a new search while it is already open
  else if (sid === 'pbs' && name && tv) o = { d: 'https://www.pbs.org/show/' + playSlug(name) + '/', how: 'title' };
  else if (sid === 'prime' && name) o = { d: 'https://app.primevideo.com/search?phrase=' + q, how: 'search' };
  else if (sid === 'disney' && name) o = { d: 'https://www.disneyplus.com/search?q=' + q, how: 'search' };
  else if (sid === 'hulu' && name) o = { d: 'https://www.hulu.com/search?q=' + q, how: 'search' };
  else if (sid === 'hbomax') o = { d: 'https://play.hbomax.com/search', how: 'app' }; // HBO Max opens its search page but ignores the words
  if (!o && sid === 'peacock' && name) {
    const pid = await peacockId(env, kind, id, name).catch(() => null);
    if (pid) o = { n: 'com.peacock.peacockfiretv/com.peacock.peacocktv.AmazonMainActivity', d: 'https://www.peacocktv.com/deeplink?deeplinkData=' + encodeURIComponent(JSON.stringify(tv ? { providerSeriesId: pid, type: 'SERIES', action: 'PLAY' } : { pvid: pid, type: 'PROGRAMME', action: 'PLAY' })), how: tv ? 'title' : 'play' };
  }
  if (!o && sid === 'paramount' && name) {
    const pu = await pplusUrl(env, kind, id, name).catch(() => null);
    if (pu) o = { d: pu, how: 'title' };
  }
  if (sid === 'prime') {
    const asin = await primeAsin(env, kind, id).catch(() => null);
    if (asin) o = { d: 'https://app.primevideo.com/detail?asin=' + asin, how: 'title' };
  }
  if (!o || o.how === 'search' || o.how === 'app') { const jl = await jwLink(env, kind, id, name, sid).catch(() => null); if (jl) o = jl; }
  if (sid === 'hbomax' && tv && (!o || o.how === 'search' || o.how === 'app')) {
    const hs = await hboShow(env, kind, id, name).catch(() => '');
    if (hs) o = { d: 'https://play.hbomax.com/' + hs, how: 'title' };
  }
  if (!o) o = { how: 'app' };
  if (sid === 'hulu' && o.d) o.pre = 6000;
  if (o.how === 'title' && PLAY_PRESS_OK.indexOf(sid) >= 0) o.k = [{ w: 9000, key: 'ENTER', quiet: 1 }, { w: 12000, key: 'ENTER', quiet: 1 }, { w: 12000, key: 'ENTER', quiet: 1 }];
  // Remember what was played and when: the real "Keep watching" row and the order of the Queue come from this.
  if (name && !url.searchParams.get('dry')) await env.DB.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind('played', kind, +id, name, d.poster_path || '', d.backdrop_path || '', d.release_date || d.first_air_date || '', 'tv', Date.now(), JSON.stringify({ svc: sid })).run().catch(() => {}); if (name && !url.searchParams.get('dry') && (kind === 'movie' || kind === 'tv')) await watchedAdd(env, kind, id, name, d).catch(() => {});
  return J(Object.assign({ ok: true, p: pkg, name, svc: (BASE_SERVICES.find((s) => s.id === sid) || {}).name || sid, tid: kind + ':' + id, sid }, o));
}

// Remote relay: the phone remote and the Fire Stick app each keep one line open here; presses are passed straight through.

const ALERT_EVENTS = ['Evacuation - Immediate', 'Evacuation Warning', 'Evacuation Order', 'Civil Danger Warning', 'Civil Emergency Message', 'Local Area Emergency', 'Shelter In Place Warning', 'Hazardous Materials Warning', 'Law Enforcement Warning', 'Nuclear Power Plant Warning', 'Radiological Hazard Warning', 'Fire Warning', 'Red Flag Warning', 'Extreme Wind Warning', 'High Wind Warning', 'Excessive Heat Warning', 'Extreme Heat Warning', 'Flash Flood Warning', 'Flood Warning', 'Tsunami Warning', 'Earthquake Warning', 'Tornado Warning', 'Dust Storm Warning'];
const ALERT_TITLES = { 'Evacuation - Immediate': 'Evacuation Order' };
const QUAKE_NEAR = 'Strong shaking in your area. Check for injuries and damage. If you smell gas, leave the house and call 911. Expect aftershocks.';
const QUAKE_FAR = 'A strong earthquake in your region. You may have felt it. Check for damage and expect aftershocks.';
const alertPlace = () => esc(HOME.place || 'Your area');
function alertWhen(ms) { return new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(ms)); }
function alertUntil(ms) {
  const day = (t) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: 'numeric', day: 'numeric' }).format(new Date(t));
  const hr = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }).format(new Date(ms)).replace(':00', '');
  if (day(ms) === day(Date.now())) return 'Until ' + hr;
  return 'Until ' + new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'long' }).format(new Date(ms)) + ' ' + hr;
}
function alertShort(t) {
  let s = String(t || '').replace(/\s+/g, ' ').replace(/\*\s*[A-Za-z ]{2,30}\.\.\./g, ' ').replace(/\.\.\./g, '. ').replace(/^[*.\s]+/, '').replace(/\s+/g, ' ').trim();
  // Older products come in capitals: turned into ordinary sentences.
  if (s && s.replace(/[^A-Z]/g, '').length > s.replace(/[^a-z]/g, '').length * 2) s = s.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (m, a, b) => a + b.toUpperCase());
  const parts = s.match(/[^.!?]+[.!?]+/g) || [s];
  let out = '';
  for (const p of parts) { if ((out + p).length > 230 && out) break; out += p; }
  out = out.trim().slice(0, 260);
  return out.charAt(0).toUpperCase() + out.slice(1);
}
function alertId(key) { let h = 7; for (const ch of String(key)) h = (h * 31 + ch.charCodeAt(0)) | 0; return 'a' + Math.abs(h).toString(36); }
function kmBetween(a, b, c, d) { const r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)); }
async function alertPush(env, msg) {
  try { await env.REMOTE.get(env.REMOTE.idFromName('home')).fetch('https://remote/broadcast', { method: 'POST', body: JSON.stringify({ tv: msg }) }); } catch (e) {}
}
async function alertActive(env) {
  return await env.DB.prepare('SELECT id,tag,title,meta,ov,src,at,ends FROM alerts WHERE done=0 AND ends>?1 ORDER BY at DESC LIMIT 1').bind(Date.now()).first();
}
async function alertGet(env, id) {
  if (!id) return null;
  return await env.DB.prepare('SELECT id,tag,title,meta,ov,src,at,ends,done FROM alerts WHERE id=?1').bind(String(id).slice(0, 30)).first();
}
async function alertSave(env, a) {
  // The same warning again (an update, a later end time): no new takeover, only the end time moves.
  const same = await env.DB.prepare('SELECT id FROM alerts WHERE ev=?1 AND ends>?2').bind(a.ev, Date.now()).first();
  if (same) { await env.DB.prepare('UPDATE alerts SET ends=MAX(ends,?1) WHERE id=?2').bind(a.ends, same.id).run(); return false; }
  const r = await env.DB.prepare('INSERT OR IGNORE INTO alerts (id,ev,tag,title,meta,ov,src,at,ends,done) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,0)').bind(a.id, a.ev, a.tag, a.title, a.meta, a.ov, a.src, Date.now(), a.ends).run();
  return !!(r && r.meta && r.meta.changes);
}
async function checkAlerts(env) {
  await loadHome(env);
  if (!(Math.abs(+HOME.lat) > 0 && Math.abs(+HOME.lon) > 0)) return; // no home spot set in Settings: no alerts
  const ALERT_HOME = [+HOME.lat, +HOME.lon];
  const found = [], seen = new Set(), log = [];
  for (const [la, lo] of [ALERT_HOME]) {
    try {
      const r = await fetch('https://api.weather.gov/alerts/active?point=' + la + ',' + lo, { headers: { 'user-agent': 'OurScreen (home TV app; boing.land)', accept: 'application/geo+json' } });
      log.push('nws ' + r.status);
      if (!r.ok) continue;
      const j = await r.json();
      log.push('nws alerts ' + (j.features || []).length);
      for (const f of j.features || []) {
        const p = f.properties || {};
        if (seen.has(p.id) || p.status !== 'Actual' || p.messageType === 'Cancel' || ALERT_EVENTS.indexOf(p.event) < 0) continue;
        seen.add(p.id);
        const ends = Date.parse(p.ends || p.expires || '') || Date.now() + 6 * 3600e3;
        if (ends < Date.now()) continue;
        const from = !p.senderName || /^NWS\b|National Weather Service/.test(p.senderName) ? 'National Weather Service' : String(p.senderName);
        found.push({ ev: 'nws:' + p.event, id: alertId(p.id), tag: /Red Flag|Fire Weather/.test(p.event) ? 'FIRE WEATHER ALERT' : 'EMERGENCY ALERT', title: ALERT_TITLES[p.event] || p.event, meta: alertPlace() + ' · ' + alertUntil(ends) + ' · ' + from, ov: alertShort(p.instruction || p.description || p.headline), src: from, ends });
      }
    } catch (e) { log.push('nws error ' + e); }
  }
  try {
    const r = await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson');
    const j = await r.json();
    log.push('usgs ' + r.status + ' quakes ' + (j.features || []).length);
    for (const f of j.features || []) {
      const p = f.properties || {}, g = (f.geometry || {}).coordinates || [];
      const lo = g[0], la = g[1], mag = +p.mag || 0;
      if (!p.time || Date.now() - p.time > 20 * 60e3 || p.type !== 'earthquake') continue;
      const km = kmBetween(ALERT_HOME[0], ALERT_HOME[1], la, lo);
      if (!((mag >= 4.5 && km <= 97) || (mag >= 6 && km <= 400))) continue;
      const near = String(p.place || '').replace(/^.* of /, '').replace(/, (CA|California)$/, '');
      found.push({ ev: 'quake:' + f.id, id: alertId('quake:' + f.id), tag: 'EARTHQUAKE ALERT', title: 'Magnitude ' + mag.toFixed(1) + ' Earthquake', meta: Math.round(km * 0.621) + ' miles from home' + (near ? ', near ' + near : '') + ' · ' + alertWhen(p.time), ov: km <= 97 ? QUAKE_NEAR : QUAKE_FAR, src: 'U.S. Geological Survey', ends: p.time + 3600e3 });
    }
  } catch (e) { log.push('usgs error ' + e); }
  // The last check, for looking after it (one row, overwritten every minute).
  await env.DB.prepare('INSERT OR REPLACE INTO links (k,v,at) VALUES (?1,?2,?3)').bind('alert:last', JSON.stringify({ log, found: found.map((a) => a.title) }), Date.now()).run().catch(() => {});
  for (const a of found) { if (await alertSave(env, a).catch(() => false)) await alertPush(env, 'ALERT ' + a.id); }
}
const ALERT_TRI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/></svg>';
const ALERT_TVI = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/></svg>';
const ALERT_PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>';
function pageAlert(tv, a, paused) {
  const home = tv ? '/tv' : '/m';
  if (!a || a.done || a.ends < Date.now()) return `<!doctype html><html><head><meta charset="utf-8"><script>location.replace('${home}')</script></head><body style="background:#0e0f13"></body></html>`;
  const K = tv ? { bar: 16, px: 150, tg: 12, ts: 24, tfs: 24, tp: '11px 20px', h1: 112, h1m: '36px 0 20px', mfs: 32, ofs: 32, ow: 1200, om: '34px 0 50px', bg: 18, bdir: 'row', bfs: 27, bp: '18px 34px', bi: 28, ffs: 22, fb: 70, fi: 24 }
    : { bar: 6, px: 26, tg: 8, ts: 15, tfs: 13, tp: '7px 12px', h1: 44, h1m: '22px 0 12px', mfs: 16, ofs: 17, ow: 360, om: '18px 0 28px', bg: 12, bdir: 'column', bfs: 18, bp: '15px 20px', bi: 20, ffs: 12, fb: 44, fi: 15 };
  const meta = tv ? a.meta : String(a.meta).split(' · ').slice(0, 2).join(' · ');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="${tv ? 'width=1920' : 'width=device-width,initial-scale=1,viewport-fit=cover'}"><meta name="theme-color" content="#0e0f13"><title>${esc(a.title)} · Our Screen</title><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><style>
*{box-sizing:border-box;margin:0}html,body{height:100%;background:#0e0f13;color:#fff;font-family:Inter,-apple-system,system-ui,sans-serif;overflow:hidden}
.bar{position:fixed;left:0;top:0;bottom:0;width:${K.bar}px;background:#e5383b}
.wrap{position:fixed;inset:0;display:flex;flex-direction:column;justify-content:center;padding:env(safe-area-inset-top) ${K.px}px 0}
.tag{display:inline-flex;align-items:center;gap:${K.tg}px;background:#e5383b;color:#fff;font-size:${K.tfs}px;font-weight:700;padding:${K.tp};border-radius:8px;letter-spacing:.04em;align-self:flex-start}.tag svg{width:${K.ts}px;height:${K.ts}px}
h1{font-size:${K.h1}px;font-weight:700;line-height:1.02;margin:${K.h1m};letter-spacing:-.01em}
.meta{font-size:${K.mfs}px;font-weight:500;color:#f0f0f0}
.ov{font-size:${K.ofs}px;line-height:1.45;color:#d6d6d6;max-width:${K.ow}px;margin:${K.om}}
.btns{display:flex;flex-direction:${K.bdir};gap:${K.bg}px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:12px;font-size:${K.bfs}px;font-weight:600;padding:${K.bp};border-radius:14px;background:rgba(255,255,255,.18);color:#fff;text-decoration:none;-webkit-tap-highlight-color:transparent}.btn svg{width:${K.bi}px;height:${K.bi}px}
.btn.play{background:#fff;color:#111}
${tv ? '.btn.f{box-shadow:0 0 0 4px #0e0f13,0 0 0 7px #fff}' : ''}
.foot{position:fixed;left:${K.px}px;right:${K.px}px;bottom:calc(${K.fb}px + env(safe-area-inset-bottom));display:flex;justify-content:space-between;align-items:center;font-size:${K.ffs}px;color:#7d808a;gap:20px}
.foot span{display:inline-flex;align-items:center;gap:10px}.foot svg{width:${K.fi}px;height:${K.fi}px}
</style></head><body><div class="bar"></div><div class="wrap" id="osal">
<span class="tag">${ALERT_TRI}${esc(a.tag)}</span>
<h1>${esc(a.title)}</h1>
<div class="meta">${esc(meta)}</div>
<p class="ov">${esc(a.ov)}</p>
<div class="btns"><a class="btn play${tv ? ' f' : ''}" href="#">Got it</a><a class="btn" href="#">${ALERT_TVI}Watch the news live</a></div>
</div><div class="foot"><span>${tv && paused ? ALERT_PAUSE + 'Your show is paused · ' + esc(paused) : ''}</span><span>${tv ? 'Source: ' : ''}${esc(a.src)}</span></div>
${tv ? '<audio id="ch" src="/tv/chime.wav" autoplay></audio>' : ''}
<script>(function(){
var TV=${tv ? 1 : 0},ID=${JSON.stringify(a.id)},HOME='${home}',busy=0;
if(TV){var W=window.innerWidth;if(W&&W<1900)document.documentElement.style.zoom=W/1920;var c=document.getElementById('ch');if(c){try{c.volume=1;var pr=c.play();if(pr&&pr.catch)pr.catch(function(){});}catch(e){}}}
var bs=[].slice.call(document.querySelectorAll('.btn')),i=0;
function f(n){i=n;bs.forEach(function(b,k){b.classList.toggle('f',TV&&k===n);});}
function done(cb){fetch('/api/alert/done?id='+encodeURIComponent(ID)+'&from='+(TV?'tv':'phone'),{method:'POST'}).catch(function(){}).then(function(){cb();});}
function stop(){var c=document.getElementById('ch');if(c){try{c.pause();}catch(e){}}}
function gotIt(){if(busy)return;busy=1;stop();var A=window.OurScreenTV;done(function(){var back=TV&&A&&A.alertDone&&A.alertDone(true);if(back){location.replace(HOME);return;}if(history.length>1)history.back();else location.replace(HOME);});}
function abc(){if(busy)return;busy=1;stop();var A=window.OurScreenTV;
fetch('/api/play?t=news:${(NEWS.find((n) => !n.nolive) || { id: 'cbsnews' }).id}&s=live').then(function(r){return r.json();}).then(function(j){
if(TV&&A){if(A.alertDone)A.alertDone(false);A.launch(JSON.stringify(j));done(function(){location.replace(HOME+'/news');});return;}
var w=new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host+'/m/api/remote');
w.onopen=function(){w.send('OPEN '+JSON.stringify(j));setTimeout(function(){try{w.close();}catch(e){}done(function(){location.replace(HOME);});},1200);};
w.onerror=function(){done(function(){location.replace(HOME);});};
}).catch(function(){busy=0;});}
bs[0].addEventListener('click',function(e){e.preventDefault();gotIt();});
bs[1].addEventListener('click',function(e){e.preventDefault();abc();});
if(TV)document.addEventListener('keydown',function(e){var k=e.key,n=e.keyCode;
if(k==='ArrowLeft'||n===37){e.preventDefault();f(0);}
else if(k==='ArrowRight'||n===39){e.preventDefault();f(1);}
else if(k==='Enter'||n===13||n===23){e.preventDefault();if(i===0)gotIt();else abc();}
else if(k==='Escape'||n===27){e.preventDefault();gotIt();}},true);
})();</script></body></html>`;
}

export class Remote {
  constructor(state, env) { this.state = state; this.env = env; }
  async fetch(req) {
    const url = new URL(req.url);
    if (url.pathname === '/broadcast' && req.method === 'POST') { const b = await req.json().catch(() => ({})); if (b.tv) for (const t of this.state.getWebSockets('tv')) { try { t.send(String(b.tv)); } catch (e) {} } return new Response('ok'); }
    if ((req.headers.get('Upgrade') || '').toLowerCase() !== 'websocket') return new Response('Expected WebSocket', { status: 426 });
    const role = url.pathname.startsWith('/tv/') ? 'tv' : 'phone';
    if (role === 'tv' && (!this.env.STICK_TOKEN || url.searchParams.get('t') !== this.env.STICK_TOKEN)) return new Response('No', { status: 403 });
    if (role === 'phone' && !/(?:^|;\s*)os_u=(p[1-4])/.test(req.headers.get('cookie') || '')) return new Response('No', { status: 403 });
    const pair = new WebSocketPair();
    this.state.acceptWebSocket(pair[1], [role]);
    if (role === 'phone') { const st = this.state.getWebSockets('tv').length ? await this.state.storage.get('st').catch(() => null) : null; try { pair[1].send(this.state.getWebSockets('tv').length ? 'tv:1' : 'tv:0'); if (st) pair[1].send('st:' + st); } catch (e) {} }
    else for (const p of this.state.getWebSockets('phone')) { try { p.send('tv:1'); } catch (e) {} }
    return new Response(null, { status: 101, webSocket: pair[0] });
  }
  webSocketMessage(ws, msg) {
    if (typeof msg !== 'string' || msg.length > 4000) return;
    if (this.state.getTags(ws).includes('phone')) {
      const tvs = this.state.getWebSockets('tv');
      if (!tvs.length) { try { ws.send('tv:0'); } catch (e) {} return; }
      if (msg !== 'ping') this.lastPhone = ws;
      for (const t of tvs) { try { t.send(msg); } catch (e) {} }
    } else if (msg === 'ping') { try { ws.send('pong'); } catch (e) {} }
    else if (msg === 'st:on' || msg === 'st:off') { this.state.storage.put('st', msg.slice(3)).catch(() => {}); for (const p of this.state.getWebSockets('phone')) { try { p.send(msg); } catch (e) {} } }
    else if (msg.startsWith('yt:')) { return this.ytSave(msg.slice(3)).catch(() => {}); }
    else if (/^na:(movie|tv):\d+:[a-z0-9]+$/.test(msg)) { const p = msg.split(':'); return this.env.DB.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind('gone', p[1], +p[2], '', '', '', '', 'tv', Date.now(), JSON.stringify({ svc: p[3] })).run().catch(() => {}); } // the streaming app said "not available" (app 0.31)
    else if (msg.startsWith('say:') || msg.startsWith('ack:')) { const ps = this.state.getWebSockets('phone'), lp = this.lastPhone; for (const p of (lp && ps.includes(lp) ? [lp] : ps)) { try { p.send(msg); } catch (e) {} } } // a short line from the Fire Stick app, shown on the phone as a small message
  }
  async ytSave(j) {
    let o; try { o = JSON.parse(j); } catch (e) { return; }
    const title = String(o.t || '').slice(0, 200), ch = String(o.a || '').slice(0, 120);
    if (!title) return;
    if (!/\s/.test(title) && title.indexOf('_') >= 0) return;
    let h = 0; for (const c of title + '|' + ch) h = (h * 31 + c.charCodeAt(0)) | 0;
    const tid = Math.abs(h);
    let vid = '';
    try { const r = await fetch('https://www.youtube.com/results?search_query=' + encodeURIComponent(title + ' ' + ch), { headers: { 'accept-language': 'en-US,en', 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' } }); const tx = await r.text(); const m = tx.match(/"videoId":"([A-Za-z0-9_-]{11})"/); if (m) vid = m[1]; } catch (e) {}
    const db = this.env.DB;
    await db.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind('ytw', 'yt', tid, title, vid ? 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg' : '', '', '', 'tv', Date.now(), JSON.stringify({ ch, vid })).run();
    await db.prepare("DELETE FROM items WHERE list='ytw' AND at < (SELECT at FROM items WHERE list='ytw' ORDER BY at DESC LIMIT 1 OFFSET 19)").run();
  }
  webSocketClose(ws, code) {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, 'bye'); } catch (e) {}
    if (this.state.getTags(ws).includes('tv') && this.state.getWebSockets('tv').filter((x) => x !== ws).length === 0) for (const p of this.state.getWebSockets('phone')) { try { p.send('tv:0'); } catch (e) {} }
  }
  webSocketError(ws) { try { ws.close(1011, 'error'); } catch (e) {} }
}

// The house key (secret HOUSE_KEY): a phone enters it once; the Fire Stick app brings STICK_TOKEN on its first load.
async function keyHash(env) {
  if (!env.HOUSE_KEY) return null;
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ourscreen:' + env.HOUSE_KEY));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
}
const PAGE_HEAD = (title) => '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#0e0f13"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Our Screen"><link rel="apple-touch-icon" href="/apple-touch-icon.png"><title>' + title + '</title><link href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&display=swap" rel="stylesheet"><style>' + SETUP_CSS + '</style></head><body>';
const SETUP_CSS = 'body{background:#0e0f13;color:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;margin:0;padding:max(28px,env(safe-area-inset-top)) 20px 60px}main{max-width:560px;margin:auto}.brand{display:flex;align-items:center;gap:10px;font-family:"DM Serif Display",serif;font-size:26px;margin-bottom:28px}.brand .lgo{width:22px;height:26px}h1{font-size:28px;margin:0 0 8px}p{color:#a8abb5;line-height:1.45;margin:0 0 18px}label{display:block;font-size:14px;color:#a8abb5;margin:18px 0 6px}input[type=text],input[type=password]{width:100%;box-sizing:border-box;background:#1b1d24;border:1px solid #2c2f39;border-radius:12px;color:#fff;font-size:17px;padding:13px 14px}button,.btn{display:inline-block;background:#e5383b;color:#fff;border:0;border-radius:999px;font-size:17px;font-weight:600;padding:13px 26px;margin-top:22px;text-decoration:none}.btn.alt{background:#2a2c34}.card{background:#16181e;border-radius:16px;padding:16px;margin:14px 0}.chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.chip{background:#23262e;border-radius:999px;padding:8px 13px;font-size:14px;color:#d6d8de;cursor:pointer;user-select:none}.chip.y{background:#1f6b45;color:#fff}.chip.n{background:#7a2326;color:#fff;text-decoration:line-through}.small{font-size:13px;color:#7d808a}.ok{color:#5fd38d}.err{color:#ff6b6e}';
function pageGate(kind) {
  const msg = kind === 'nokey' ? '<h1>Almost there</h1><p>Set a house key first: in Cloudflare, add a secret named HOUSE_KEY to this Worker (any phrase you like). Then open this page again.</p>'
    : '<h1>Welcome</h1><p>Enter your house key once. This phone remembers it.</p>' + (kind === 'wrong' ? '<p class="err">That key did not match.</p>' : '') + '<form method="post" action="/join"><label for="k">House key</label><input id="k" name="k" type="password" autocomplete="current-password" required><button type="submit">Continue</button></form>';
  return PAGE_HEAD('Our Screen') + '<main><span class="brand">' + LOGO + 'Our Screen</span>' + msg + '</main></body></html>';
}
const SETUP_GENRES = [[28, 'Action'], [12, 'Adventure'], [16, 'Animation'], [35, 'Comedy'], [80, 'Crime'], [99, 'Documentary'], [18, 'Drama'], [10751, 'Family'], [14, 'Fantasy'], [36, 'History'], [27, 'Horror'], [9648, 'Mystery'], [10749, 'Romance'], [878, 'Science fiction'], [53, 'Thriller'], [10752, 'War'], [37, 'Western']];
// Setup (first run, and later from Settings): the people in the house with what each likes and does not want,
// the phone's time zone, and the spot used for emergency alerts.
function pageSetup(first) {
  const people = PROFILES === DEF_PEOPLE ? [] : PROFILES;
  const card = (i) => {
    const p = people[i] || { id: 'p' + (i + 1), name: '', likes: [], avoid: [] };
    const chips = SETUP_GENRES.map(([g, n]) => '<span class="chip' + (p.likes.includes(g) ? ' y' : p.avoid.includes(g) ? ' n' : '') + '" data-g="' + g + '" data-p="' + (i + 1) + '">' + n + '</span>').join('');
    return '<div class="card"><label for="n' + (i + 1) + '">' + (i ? 'Person ' + (i + 1) + ' (optional)' : 'Your name') + '</label><input id="n' + (i + 1) + '" name="n' + (i + 1) + '" type="text" maxlength="20" value="' + esc(p.name) + '"' + (i ? '' : ' required') + '><input type="hidden" name="l' + (i + 1) + '" value="' + p.likes.join(',') + '"><input type="hidden" name="a' + (i + 1) + '" value="' + p.avoid.join(',') + '"><div class="small" style="margin-top:12px">Tap once for a favourite, twice for a no.</div><div class="chips">' + chips + '</div></div>';
  };
  const hasSpot = Math.abs(+HOME.lat) > 0;
  return PAGE_HEAD('Set up Our Screen') + '<main><span class="brand">' + LOGO + 'Our Screen</span><h1>' + (first ? 'Set up your screen' : 'People and home') + '</h1><p>Who watches here? Up to four people. Their favourites shape the suggestions, and a no keeps a kind of film away from them.</p><form method="post" action="/m/setup">' + [0, 1, 2, 3].map(card).join('') +
    '<div class="card"><label>Emergency alerts</label><p class="small">Serious alerts for your area (evacuations, fire, flood, strong earthquakes) take over the TV. They need your home spot. It stays in your own Cloudflare account.</p><input type="hidden" name="lat" value="' + (hasSpot ? esc(HOME.lat) : '') + '"><input type="hidden" name="lon" value="' + (hasSpot ? esc(HOME.lon) : '') + '"><label for="place">Name of your area</label><input id="place" name="place" type="text" maxlength="40" placeholder="Home" value="' + esc(HOME.place || '') + '"><a class="btn alt" href="#" id="spot">' + (hasSpot ? 'Update to where this phone is now' : 'Use where this phone is now') + '</a><div class="small" id="spotmsg" style="margin-top:10px">' + (hasSpot ? '<span class="ok">Home spot is set.</span>' : 'Not set yet. Alerts stay off until it is.') + '</div></div>' +
    '<input type="hidden" name="tz" value=""><button type="submit">' + (first ? 'Next: pick your services' : 'Save') + '</button></form></main>' +
    '<script>(function(){' +
    'var f=document.forms[0];try{f.tz.value=Intl.DateTimeFormat().resolvedOptions().timeZone||"";}catch(e){}' +
    'document.querySelectorAll(".chip").forEach(function(c){c.addEventListener("click",function(){var p=c.getAttribute("data-p"),g=c.getAttribute("data-g");if(c.classList.contains("y")){c.classList.remove("y");c.classList.add("n");}else if(c.classList.contains("n")){c.classList.remove("n");}else{c.classList.add("y");}' +
    'var y=[],n=[];document.querySelectorAll(".chip[data-p=\'"+p+"\']").forEach(function(x){if(x.classList.contains("y"))y.push(x.getAttribute("data-g"));if(x.classList.contains("n"))n.push(x.getAttribute("data-g"));});f["l"+p].value=y.join(",");f["a"+p].value=n.join(",");});});' +
    'document.getElementById("spot").addEventListener("click",function(e){e.preventDefault();var m=document.getElementById("spotmsg");if(!navigator.geolocation){m.textContent="This phone cannot share its location.";return;}m.textContent="Finding this phone...";navigator.geolocation.getCurrentPosition(function(p){f.lat.value=p.coords.latitude.toFixed(3);f.lon.value=p.coords.longitude.toFixed(3);m.innerHTML="<span class=ok>Got it. Press Save to keep it.</span>";},function(){m.textContent="Location was not allowed. You can try again.";},{timeout:15000});});' +
    '})();</script></body></html>';
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/robots.txt') return new Response('User-agent: *' + String.fromCharCode(10) + 'Disallow: /' + String.fromCharCode(10), { headers: { 'content-type': 'text/plain' } });
    if (/bot|crawl|spider|slurp|facebookexternalhit|anthropic-ai|cohere-ai|ia_archiver|Perplexity|ChatGPT-User|Claude-User|meta-externalagent|Google-Extended/i.test(req.headers.get('user-agent') || '')) return new Response('Private', { status: 403, headers: { 'content-type': 'text/plain', 'x-robots-tag': 'noindex, nofollow' } });
    const path = url.pathname.replace(/\/+$/, '') || '/';
    const html = (s, st = 200) => new Response(s, { status: st, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } });
    try {
      if (path === '/apple-touch-icon.png' || path === '/apple-touch-icon-precomposed.png' || path === '/favicon.ico') {
        const ic = await env.UI.get('icon180', 'arrayBuffer');
        return new Response(ic, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=86400' } });
      }
      if (path === '/tv/hls.js') {
        let js = await env.UI.get('hls.js');
        if (!js) { try { const hr = await fetch('https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js'); if (hr.ok) { js = await hr.text(); if (js.length > 100000) await env.UI.put('hls.js', js); } } catch (e) {} }
        if (!js) return Response.redirect('https://cdn.jsdelivr.net/npm/hls.js@1/dist/hls.min.js', 302);
        return new Response(js, { headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'public, max-age=86400' } });
      }
      if (path === '/tv/api/remote') return env.REMOTE.get(env.REMOTE.idFromName('home')).fetch(req);
      if (path === '/api/typemap') return new Response(JSON.stringify(TYPE_MAP), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      // ---- the house key ----
      const kh = await keyHash(env);
      if (!kh) return html(pageGate('nokey'), 503);
      const keyCookie = 'os_k=' + kh + '; Path=/; Max-Age=34560000; SameSite=Lax; Secure; HttpOnly';
      if (path === '/join' && req.method === 'POST') {
        const fd = await req.formData().catch(() => null);
        if (fd && String(fd.get('k') || '') === env.HOUSE_KEY) return new Response(null, { status: 302, headers: { location: '/', 'set-cookie': keyCookie } });
        return html(pageGate('wrong'), 403);
      }
      const qk = url.searchParams.get('k');
      if (qk && (qk === env.HOUSE_KEY || (env.STICK_TOKEN && qk === env.STICK_TOKEN))) { url.searchParams.delete('k'); return new Response(null, { status: 302, headers: { location: url.pathname + url.search, 'set-cookie': keyCookie } }); }
      if (((req.headers.get('cookie') || '').match(/(?:^|;\s*)os_k=([0-9a-f]{64})/) || [])[1] !== kh) return html(pageGate(''), 401);
      const { people: P0 } = await loadHome(env);
      // ---- setup: first run on a phone, and Settings > People and home ----
      if (path === '/m/setup' && req.method === 'POST') {
        const fd = await req.formData();
        const ids = (s) => String(fd.get(s) || '').split(',').map(Number).filter((g) => SETUP_GENRES.some((x) => x[0] === g));
        const people = [];
        for (let i = 1; i <= 4; i++) { const n = String(fd.get('n' + i) || '').trim().slice(0, 20); if (n) people.push({ id: 'p' + i, name: n, color: PROFILE_COLORS[i - 1], likes: ids('l' + i), avoid: ids('a' + i).filter((g) => !ids('l' + i).includes(g)) }); }
        if (!people.length) people.push({ id: 'p1', name: 'Me', color: PROFILE_COLORS[0], likes: [], avoid: [] });
        const la = parseFloat(fd.get('lat')), lo = parseFloat(fd.get('lon'));
        const home = { tz: String(fd.get('tz') || HOME.tz || '').slice(0, 60), place: String(fd.get('place') || '').trim().slice(0, 40) };
        if (Math.abs(la) > 0 && Math.abs(la) <= 90 && Math.abs(lo) > 0 && Math.abs(lo) <= 180) { home.lat = Math.round(la * 1000) / 1000; home.lon = Math.round(lo * 1000) / 1000; }
        await setPref(env, 'people', people);
        await setPref(env, 'home', home);
        const first = !Array.isArray(P0) || !P0.length;
        const me = (((req.headers.get('cookie') || '').match(/(?:^|;\s*)os_u=(p[1-4])/) || [])[1]);
        const keep = me && people.some((p) => p.id === me) ? me : people[0].id;
        return new Response(null, { status: 302, headers: { location: first ? '/m/settings/add' : '/m/settings', 'set-cookie': 'os_u=' + keep + '; Path=/; Max-Age=34560000; SameSite=Lax; Secure; HttpOnly' } });
      }
      if (path === '/m/setup') return html(pageSetup(!Array.isArray(P0) || !P0.length));
      if (path.startsWith('/m') && !path.startsWith('/m/api') && !path.startsWith('/m/peek') && (!Array.isArray(P0) || !P0.length)) return Response.redirect(url.origin + '/m/setup', 302);
      if (path === '/m/api/remote') return env.REMOTE.get(env.REMOTE.idFromName('home')).fetch(req);
      if (path === '/api/learn') return learnMeta(env);
      if (path === '/api/play') return apiPlay(env, url);
      if (path === '/api/where') {
        const ts = (url.searchParams.get('t') || '').split(',').filter((t) => /^(movie|tv):\d+$/.test(t)).slice(0, 40);
        const out = {};
        await Promise.all(ts.map(async (t) => { const [k, id] = t.split(':'); const w = await whereIs(env, k, id); out[t] = w.mine[0] || (w.other.length ? shortWhere(w) : 'Not streaming'); }));
        return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': 'max-age=120' } }); // was 1 hour: the TV kept old service logos
      }
      if (path === '/tv/alert' || path === '/m/alert') return html(pageAlert(path === '/tv/alert', await alertGet(env, url.searchParams.get('id')).catch(() => null), (url.searchParams.get('p') || '').slice(0, 120)));
      if (path === '/tv/chime.wav') { const b = await env.UI.get('alert-chime.wav', 'arrayBuffer'); return new Response(b, { headers: { 'content-type': 'audio/wav', 'cache-control': 'public, max-age=86400' } }); }
      if (path === '/api/alert/now') return new Response(JSON.stringify({ a: await alertActive(env).catch(() => null) }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      if (path === '/api/alert/done' && req.method === 'POST') {
        await env.DB.prepare('UPDATE alerts SET done=1 WHERE id=?1').bind((url.searchParams.get('id') || '').slice(0, 30)).run().catch(() => {});
        if (url.searchParams.get('from') === 'phone') await alertPush(env, 'ALERTDONE');
        return new Response('ok', { headers: { 'cache-control': 'no-store' } });
      }
      if (path === '/api/waitcheck') {
        const tk = await env.UI.get('alert-test-key');
        if (!tk || url.searchParams.get('k') !== tk) return new Response('No', { status: 403 });
        await checkWaiting(env);
        const l = await env.DB.prepare("SELECT v FROM links WHERE k='wait:last'").first().catch(() => null);
        return new Response(l ? l.v : 'none', { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (path === '/api/alert/check') {
        const tk = await env.UI.get('alert-test-key');
        if (!tk || url.searchParams.get('k') !== tk) return new Response('No', { status: 403 });
        await checkAlerts(env);
        const l = await env.DB.prepare("SELECT v FROM links WHERE k='alert:last'").first().catch(() => null);
        return new Response(l ? l.v : 'none', { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (path === '/api/alert/test') {
        const tk = await env.UI.get('alert-test-key');
        if (!tk || url.searchParams.get('k') !== tk) return new Response('No', { status: 403 });
        const quake = url.searchParams.get('kind') === 'quake', id = 't' + Date.now().toString(36);
        const a = quake ? { ev: 'test:' + id, id, tag: 'TEST · NOT A REAL ALERT', title: 'Magnitude 5.8 Earthquake', meta: '12 miles from home · ' + alertWhen(Date.now()), ov: QUAKE_NEAR, src: 'U.S. Geological Survey', ends: Date.now() + 15 * 60e3 }
          : { ev: 'test:' + id, id, tag: 'TEST · NOT A REAL ALERT', title: 'Evacuation Warning', meta: alertPlace() + ' · Issued ' + alertWhen(Date.now()) + ' · Local fire department', ov: 'A wildfire is moving toward your area. Get ready to leave now: medicine, phones, papers and pets. If you are told to go, leave right away.', src: 'LA County Fire', ends: Date.now() + 15 * 60e3 };
        await alertSave(env, a);
        if (url.searchParams.get('push') !== '0') await alertPush(env, 'ALERT ' + id);
        return new Response(id, { headers: { 'cache-control': 'no-store' } });
      }
      if (path === '/') {
        if (/iPhone|iPad|Android/.test(req.headers.get('user-agent') || '')) return Response.redirect(url.origin + '/m', 302);
        return html(pageStart());
      }
      const m = path.match(/^\/(tv|m)(\/.*)?$/);
      if (!m) return html('Not found', 404);
      const ckh = req.headers.get('cookie') || '';
      const asQ = url.searchParams.get('as');
      const cu = (ckh.match(/(?:^|;\s*)os_u=(p[1-4])/) || [])[1];
      const u = m[1] === 'tv' ? null : PEOPLE[asQ] ? asQ : cu || null;
      const sub0 = m[2] || '';
      if (m[1] === 'tv' && LIVE_PAGES[(sub0.match(/^\/live\/([a-z0-9]+)$/) || [])[1]]) return html(pageLive(sub0.slice(6)));
      if (m[1] === 'm' && sub0 === '/who') return html(pageWho({ shot: url.searchParams.has('shot') }, url.searchParams.get('next') || '/m'));
      if (m[1] === 'm' && sub0 === '/who/set') {
        const nu = url.searchParams.get('u'), nx = url.searchParams.get('next') || '/m';
        return new Response(null, { status: 302, headers: { location: /^\/m(\/|\?|$)/.test(nx) ? nx : '/m', 'set-cookie': `os_u=${PEOPLE[nu] ? nu : ''}; Path=/; Max-Age=34560000; SameSite=Lax; Secure; HttpOnly` } });
      }
      if (m[1] === 'm' && !u && !/^\/(peek|api)\//.test(sub0) && !url.searchParams.has('shot')) return Response.redirect(url.origin + (PROFILES.length === 1 ? '/m/who/set?u=' + PROFILES[0].id + '&next=' : '/m/who?next=') + encodeURIComponent(path + url.search), 302);
      const [tvc, mc, own, S] = await Promise.all([env.UI.get('tv.css'), env.UI.get('phone.css'), env.UI.get('owned', 'json'), loadState(env, u)]);
      applyChannels(S.prefs.channels);
      CSS = { tv: tvc || TV_CSS, m: mc || PHONE_CSS };
      const ck = ((req.headers.get('cookie') || '').match(/(?:^|;\s*)os_c=([A-Z.]*)/) || [])[1];
      const OC = Array.isArray(S.prefs.countries) ? S.prefs.countries.filter((k) => COUNTRIES.some((x) => x[0] === k)) : ck === undefined ? DEF_OC : ck.split('.').filter((k) => COUNTRIES.some((x) => x[0] === k));
      const OWN = (own || []).map((x) => ({ ...x, kind: x.kind || 'movie' }));
      const HM = S.prefs.nomarvel === true ? await marvelIds(env).catch(() => null) : null;
      const MARVEL = new Set(HM ? HM.ids : []);
      const __al = /^\/(api|peek)\//.test(m[2] || '') ? null : await alertActive(env).catch(() => null);
      const renv = Object.assign(Object.create(env), { OC, NOANIM: S.prefs.noanim !== false, NOREAL: S.prefs.noreal !== false, NOMARVEL: S.prefs.nomarvel === true, OWN, OWNSET: new Set(OWN.map((x) => x.kind + ':' + x.id)), S, MARVEL, __heroStale: !!(HM && HM.stale), __alert: __al });
      const c = { tv: m[1] === 'tv', base: '/' + m[1], env: renv, ctx, shot: url.searchParams.has('shot'), card: url.searchParams.get('card') || '', u };
      const sub = m[2] || '';
      const sid = svc(url.searchParams.get('s') || '') ? url.searchParams.get('s') : null;
      let t;
      if (sub === '/api/qorder' && req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        const keys = (Array.isArray(b.keys) ? b.keys : []).slice(0, 300).filter((k) => /^(movie|tv):[0-9]+$/.test(String(k)));
        const now = Date.now();
        const stm = keys.map((k, i) => env.DB.prepare("UPDATE items SET at=?1 WHERE list='our' AND kind=?2 AND tid=?3").bind(now - i * 10, k.split(':')[0], +k.split(':')[1]));
        if (stm.length) await env.DB.batch(stm);
        return new Response(JSON.stringify({ ok: true, n: stm.length }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (sub === '/api/ytlist' && req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        const vid = String(b.vid || '');
        let ok = ytOk(vid);
        if (ok) {
          const tid = ytTid(vid);
          if (b.on) await env.DB.prepare('INSERT OR REPLACE INTO items (list,kind,tid,title,poster,backdrop,year,by,at,extra) VALUES (?1,?2,?3,?4,?5,?6,?7,?8,?9,?10)').bind('ytl', 'yt', tid, String(b.t || '').slice(0, 200), 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg', '', '', c.u || 'tv', Date.now(), JSON.stringify({ vid, ch: String(b.ch || '').slice(0, 120), len: String(b.len || '').slice(0, 12) })).run();
          else await env.DB.prepare("DELETE FROM items WHERE list='ytl' AND kind='yt' AND tid=?1").bind(tid).run();
        }
        return new Response(JSON.stringify({ ok, on: !!b.on }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (sub === '/api/aipick') {
        let st = 'off';
        if (c.env.S.u && aiPicksOn(c.env)) { const ask = pickAsk(c.env); st = (await c.env.UI.get(ask.key).catch(() => null)) ? 'cached' : await pickBuild(c.env, ask).catch((e) => 'error ' + e); }
        return new Response(String(st), { headers: { 'cache-control': 'no-store' } });
      }
      if (sub === '/api/herowarm') {
        const n = c.env.__heroStale ? await heroBuild(c.env).catch((e) => 'error ' + e) : 'fresh';
        return new Response(String(n), { headers: { 'cache-control': 'no-store' } });
      }
      if (sub === '/api/arrwarm') {
        const n = await arrFetch(c.env).catch((e) => 'error ' + e);
        return new Response(String(n), { headers: { 'cache-control': 'no-store' } });
      }
      if (sub === '/api/jwwarm' && req.method === 'POST') {
        const b = await req.json().catch(() => []);
        await jwmLoad(c.env);
        const need = (Array.isArray(b) ? b : []).filter((x) => x && /^(movie|tv):[0-9]+$/.test(x.k || '') && x.t).filter((x) => { const j = JWM.get(x.k); return !j || Date.now() - j.at > 6 * 36e5; }).slice(0, 16);
        let n = 0;
        for (let i = 0; i < need.length; i += 4) { const g = await Promise.all(need.slice(i, i + 4).map((x) => jwCheck(c.env, x.k.split(':')[0], +x.k.split(':')[1], String(x.t)).catch(() => null))); n += g.filter(Boolean).length; }
        return new Response(JSON.stringify({ ok: true, asked: need.length, found: n }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (sub === '/api/act' && req.method === 'POST') {
        const b = await req.json().catch(() => ({}));
        let out;
        try { out = await doAct(c, b); } catch (e) { out = { ok: false, msg: 'Something went wrong, try again' }; }
        return new Response(JSON.stringify(out), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (sub === '/api/fill') {
        const T = await taste(c, { recs: 20, prov: 25 });
        return new Response(JSON.stringify({ seeds: T.seeds, cached: T.cached, missing: T.missing, provNeed: T.provNeed, forMe: T.forMe.length, forTwo: T.forTwo.length, because: T.because.items.length }), { headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
      }
      if (sub === '') {
        const r = html(await pageHome(c));
        if (cu && !asQ) r.headers.append('set-cookie', `os_u=${cu}; Path=/; Max-Age=34560000; SameSite=Lax; Secure; HttpOnly`);
        return r;
      }
      if (sub === '/movies') return html(await pageBrowse(c, 'movie', sid));
      if (sub === '/shows') return html(await pageBrowse(c, 'tv', sid));
      if (sub === '/browse') return html(await pageGrid(c, url));
      if (sub === '/news') return html(pageNews(c));
      if (sub === '/purchases') return html(shell(c, 'Our purchases', `<h1 class="ph">Our purchases <span>${renv.OWN.filter((x) => x.kind === 'movie').length} films and ${renv.OWN.filter((x) => x.kind === 'tv').length} shows you own on Prime Video</span></h1><section class="nsec"><h2>Films</h2><div class="grid">${renv.OWN.filter((x) => x.kind === 'movie').map((x) => tile(c, x, 'poster')).join('')}</div></section><section class="nsec"><h2>Shows</h2><div class="grid">${renv.OWN.filter((x) => x.kind === 'tv').map((x) => tile(c, x, 'poster')).join('')}</div></section>${credit()}`, { back: true, tab: c.tv ? 'movies' : 'browse', pad: true }));
      if (sub === '/list') return html(await pageList(c, url));
      if (sub === '/settings/add') return html(await pageAdd(c));
      if (sub === '/settings/never') return html(pageNever(c));
      if (sub === '/settings/blocked') return html(pageBlocked(c));
      if (sub === '/pick') return Response.redirect(url.origin + c.base, 302);
      if (sub === '/settings/real') { await setPref(env, 'noreal', url.searchParams.get('on') !== '1'); return new Response(null, { status: 302, headers: { location: c.base + '/settings#real' } }); }
    if (sub === '/settings/anim') {
        await setPref(env, 'noanim', url.searchParams.get('on') !== '1');
        return new Response(null, { status: 302, headers: { location: c.base + '/settings#anim' } });
      }
      if (sub === '/settings/country') {
        const k = url.searchParams.get('c') || '';
        let n = OC.filter((x) => x !== k);
        if (url.searchParams.get('on') === '1' && COUNTRIES.some((x) => x[0] === k)) n.push(k);
        await setPref(env, 'countries', n);
        return new Response(null, { status: 302, headers: { location: c.base + '/settings#countries' } });
      }
      if (sub === '/settings/ai') { await setPref(env, 'aipicks', url.searchParams.get('on') === '1'); return new Response(null, { status: 302, headers: { location: c.base + '/settings#ai' } }); }
      if (sub === '/settings/marvel') { await setPref(env, 'nomarvel', url.searchParams.get('on') === '1'); return new Response(null, { status: 302, headers: { location: c.base + '/settings#marvel' } }); }
      if (sub === '/settings') return html(pageSettings(c));
      if (sub === '/search') return html(await pageSearch(c, (url.searchParams.get('q') || '').slice(0, 80).trim(), url));
      if ((t = sub.match(/^\/title\/(movie|tv)\/(\d+)$/))) return html(await pageTitle(c, t[1], t[2]));
      if ((t = sub.match(/^\/person\/(\d+)$/))) return html(await pagePerson(c, t[1]));
      if ((t = sub.match(/^\/peek\/(movie|tv)\/(\d+)$/))) return html(await pagePeek(c, t[1], t[2], url.searchParams.get('r') === '1'));
      return html('Not found', 404);
    } catch (e) {
      return html('<body style="background:#0e0f13;color:#fff;font:20px sans-serif;padding:40px">Something went wrong: ' + esc(e.message) + '</body>', 500);
    }
  },
  async scheduled(ev, env, ctx) {
    if (ev.cron !== '* * * * *') { ctx.waitUntil(checkWaiting(env)); return; }
    const t = new Date(ev.scheduledTime || Date.now()), mi = t.getUTCMinutes(), hr = +new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).format(t);
    await loadHome(env);
    const jobs = [checkAlerts(env)];
    if (mi === 7 && [6, 10, 14, 18].includes(hr)) jobs.push(checkWaiting(env));
    ctx.waitUntil(Promise.all(jobs.map((p) => Promise.resolve(p).catch(() => null))));
  },
};
