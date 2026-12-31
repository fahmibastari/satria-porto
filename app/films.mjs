export const films = [
  {id:'ride', title:'Sunday Ride — Krui', type:'Travel film', duration:'01:53', drive:'1Bds4a1jk1Mnp4_gL8Q1HxnkZ0wLHsbSA', focus:0.66, hero:'coast'},
  {id:'wedding', title:'Nabila & Agung', type:'Wedding · Same-day edit', duration:'02:48', drive:'1juItB__Lfc9nXrIpKueDH2TkaUP2hzwq', focus:0.52},
  {id:'newyear', title:'Marriott — New Year 2025', type:'Event film', duration:'02:19', drive:'1uWEiBPb5aROMPfiT0rGv242tiLBHsENS', focus:0.57},
  {id:'arrive', title:'Marriott — Arrive', type:'Hospitality campaign', duration:'00:42', drive:'1PIxB9_4hZ0zjFU8w2eCyFs5zi9xUYJ05', focus:0.59, portrait:true},
  {id:'pink', title:'Pinktober', type:'Sports campaign', duration:'00:21', drive:'1Ep7CDBUkLPDmcviIIx-ten0PzG5tzjby', portrait:true},
  {id:'remember', title:'Marriott — Remember', type:'Hospitality campaign', duration:'00:21', drive:'1lPvLTo5UkGkQHhh9xwSQlkUKMgKg5DhG', portrait:true},
  {id:'grade', title:'Marriott — Color Study', type:'Color grading', duration:'01:01', drive:'11hdqbaQjpk6HXete1X6IIgEAW28n1mcp', hero:'dance'},
]
export const featured = films.slice(0,4)
export const grades = [
  ['dance', 'Performance', 'A dancer in red and gold'],
  ['kitchen', 'Kitchen', 'A chef cooking over an open flame'],
  ['temple', 'Temple', 'A dancer framed by a temple entrance'],
]
export const archive = 'https://drive.google.com/drive/folders/1iALgMbzZJbrNjpQXO0OHJp2PPhyJuX1B'
export const driveLink = film => 'https://drive.google.com/file/d/' + film.drive + '/view'
export const media = (name, ext='webp') => '/media/' + name + '.' + ext
export const number = n => String(n).padStart(2,'0')
