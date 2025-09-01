// Simple Movie Booking App
// Data: static movie list
const MOVIES = [
  {id: 'm1', title: 'The Silent Sea', desc: 'Sci-fi thriller about a lunar mission.', price: 250, thumb: 'https://picsum.photos/seed/m1/400/240'},
  {id: 'm2', title: 'City of Dreams', desc: 'Heartfelt drama in a bustling city.', price: 200, thumb: 'https://picsum.photos/seed/m2/400/240'},
  {id: 'm3', title: 'Racer X', desc: 'High octane racing action.', price: 300, thumb: 'https://picsum.photos/seed/m3/400/240'},
  {id: 'm4', title: 'Mystic Falls', desc: 'A mystery that bends reality.', price: 220, thumb: 'https://picsum.photos/seed/m4/400/240'},
  {id: 'm5', title: 'Laugh Riot', desc: 'A comedy to lift your spirits.', price: 180, thumb: 'https://picsum.photos/seed/m5/400/240'},
  {id: 'm6', title: 'Animated Tales', desc: 'Fun family animation.', price: 150, thumb: 'https://picsum.photos/seed/m6/400/240'}
];

// Simple state
let state = {
  user: null,
  selectedMovie: null,
  selectedSeats: [],
  // selectedSeats will now store objects: {id: 'A1', cls: 'balcony', price: 300}
  occupiedSeats: {}, // map movieId -> array of occupied seat ids
};

// Seat class definitions and multipliers (relative to base movie price)
const SEAT_CLASSES = [
  {key: 'balcony', label: 'Balcony', multiplier: 1.6},
  {key: 'first', label: '1st Class', multiplier: 1.25},
  {key: 'second', label: '2nd Class', multiplier: 1.0},
];

// DOM refs
const screens = {
  login: document.getElementById('login-screen'),
  movies: document.getElementById('movies-screen'),
  seats: document.getElementById('seats-screen'),
  payment: document.getElementById('payment-screen'),
  confirmation: document.getElementById('confirmation-screen')
};

const mobileInput = document.getElementById('mobile-input');
const sendOtpBtn = document.getElementById('send-otp');
const otpArea = document.getElementById('otp-area');
const otpHint = document.getElementById('otp-hint');
const otpInput = document.getElementById('otp-input');
const verifyOtpBtn = document.getElementById('verify-otp');

const moviesGrid = document.getElementById('movies-grid');
const logoutBtn = document.getElementById('logout-btn');

const seatMapEl = document.getElementById('seat-map');
const seatsMovieTitle = document.getElementById('seats-movie-title');
const selectedInfo = document.getElementById('selected-info');
const proceedPaymentBtn = document.getElementById('proceed-payment');
const backToMoviesBtn = document.getElementById('back-to-movies');

const paymentSummary = document.getElementById('payment-summary');
const payNowBtn = document.getElementById('pay-now');
const backToSeatsBtn = document.getElementById('back-to-seats');

const confirmationDetails = document.getElementById('confirmation-details');
const backToListBtn = document.getElementById('back-to-list');

// Utils
function show(screen){
  Object.values(screens).forEach(s => s.classList.add('hidden'));
  screen.classList.remove('hidden');
}

function saveBookings(){
  localStorage.setItem('bookings_v1', JSON.stringify(state.occupiedSeats));
}

function loadBookings(){
  try{
    const raw = localStorage.getItem('bookings_v1');
    if(raw) state.occupiedSeats = JSON.parse(raw);
  }catch(e){console.warn('load failed',e)}
}

// Authentication (mobile + OTP simulation)
sendOtpBtn.addEventListener('click', ()=>{
  const mobile = mobileInput.value.trim();
  if(!/^[6-9]\d{9}$/.test(mobile)){
    alert('Enter a valid 10-digit mobile starting with 6-9 (India)');
    return;
  }
  // simulate sending otp
  const otp = Math.floor(1000 + Math.random()*9000).toString();
  otpArea.classList.remove('hidden');
  otpHint.textContent = `Simulated OTP: ${otp} (auto-filled for demo)`;
  otpInput.value = otp;
  // store mobile in temp
  state.user = {mobile};
});

verifyOtpBtn.addEventListener('click', ()=>{
  const v = otpInput.value.trim();
  if(!v){alert('Enter OTP');return}
  // accept any non-empty OTP for demo
  localStorage.setItem('user_v1', JSON.stringify(state.user));
  loadMoviesScreen();
});

function loadMoviesScreen(){
  renderMovies();
  show(screens.movies);
}

logoutBtn.addEventListener('click', ()=>{
  localStorage.removeItem('user_v1');
  state.user = null;
  state.selectedMovie = null;
  state.selectedSeats = [];
  show(screens.login);
});

// Movies rendering
function renderMovies(){
  moviesGrid.innerHTML = '';
  MOVIES.forEach(m=>{
    const card = document.createElement('div'); card.className='movie-card';
    const thumb = document.createElement('div'); thumb.className='movie-thumb'; thumb.style.backgroundImage = `url(${m.thumb})`;
    const title = document.createElement('div'); title.className='movie-title'; title.textContent = m.title;
    const desc = document.createElement('div'); desc.className='movie-desc'; desc.textContent = m.desc;
    const footer = document.createElement('div'); footer.className='movie-footer';
    const price = document.createElement('div'); price.className='price'; price.textContent = `₹${m.price}`;
    const btn = document.createElement('button'); btn.textContent='Book Now';
    btn.addEventListener('click', ()=>{ startSeatSelection(m); });
    footer.appendChild(price); footer.appendChild(btn);
    card.appendChild(thumb); card.appendChild(title); card.appendChild(desc); card.appendChild(footer);
    moviesGrid.appendChild(card);
  });
}

// Seat map generation similar to Google Movie booking
function startSeatSelection(movie){
  state.selectedMovie = movie;
  state.selectedSeats = [];
  seatsMovieTitle.textContent = `Select Seats — ${movie.title}`;
  renderSeatMap(movie.id);
  updateSelectedInfo();
  show(screens.seats);
}

function renderSeatMap(movieId){
  // seat layout: 8 rows (A-H), 10 seats each (1-10)
  // We'll assign classes by row ranges: A-B => Balcony, C-D-E => 1st, F-G-H => 2nd
  const rows = 'ABCDEFGH'.split('');
  seatMapEl.innerHTML = '';
  const occupied = new Set((state.occupiedSeats[movieId]||[]));
  const basePrice = state.selectedMovie?.price || 0;
  rows.forEach(r=>{
    const rowEl = document.createElement('div'); rowEl.className='row';
    for(let i=1;i<=10;i++){
      const seatId = `${r}${i}`;
      const s = document.createElement('div'); s.className='seat';
      // determine class
      let clsKey = 'second';
      if(['A','B'].includes(r)) clsKey = 'balcony';
      else if(['C','D','E'].includes(r)) clsKey = 'first';
      s.dataset.cls = clsKey;
  if(occupied.has(seatId)) s.classList.add('occupied'); else s.classList.add('available');
  const classDef = SEAT_CLASSES.find(x=>x.key===clsKey) || SEAT_CLASSES[2];
  const seatPrice = Math.round(basePrice * (classDef.multiplier || 1));
  s.dataset.price = seatPrice;
  s.title = `${seatId} — ${classDef.label} — ₹${seatPrice}`;
      s.dataset.seat = seatId;
      s.addEventListener('click', ()=>onSeatClick(s, movieId));
      // add class marker for style
      s.classList.add(`cls-${s.dataset.cls}`);
      rowEl.appendChild(s);
    }
    seatMapEl.appendChild(rowEl);
  });
  // show seat class legend dynamically
  renderSeatClassLegend();
}

function renderSeatClassLegend(){
  // create or update a legend node under seat-map
  let legend = document.getElementById('seat-class-legend');
  if(!legend){
    legend = document.createElement('div'); legend.id='seat-class-legend'; legend.className='legend classes';
    seatMapEl.parentNode.insertBefore(legend, seatMapEl.nextSibling);
  }
  legend.innerHTML = '';
  SEAT_CLASSES.forEach(c=>{
    const el = document.createElement('div'); el.style.display='flex'; el.style.gap='8px';
    const dot = document.createElement('span'); dot.className = `seat cls-${c.key}`;
    dot.style.width='18px'; dot.style.height='18px'; dot.style.display='inline-block'; dot.style.borderRadius='4px';
    const lbl = document.createElement('div'); lbl.textContent = `${c.label} — x${c.multiplier}`; lbl.style.color='var(--muted)';
    el.appendChild(dot); el.appendChild(lbl);
    legend.appendChild(el);
  });
}

function onSeatClick(el, movieId){
  if(el.classList.contains('occupied')) return;
  const seatId = el.dataset.seat;
  const cls = el.dataset.cls || 'second';
  // selectedSeats stores objects
  const existingIdx = state.selectedSeats.findIndex(s=>s.id===seatId);
  if(existingIdx>=0){
    // deselect
    el.classList.remove('selected');
    el.classList.add('available');
    state.selectedSeats.splice(existingIdx,1);
  }else{
    // select
    el.classList.remove('available');
    el.classList.add('selected');
    const base = state.selectedMovie.price;
    const multiplier = (SEAT_CLASSES.find(x=>x.key===cls)?.multiplier) || 1;
    const seatPrice = Math.round(base * multiplier);
    state.selectedSeats.push({id: seatId, cls, price: seatPrice});
  }
  updateSelectedInfo();
}

function updateSelectedInfo(){
  if(state.selectedSeats.length===0){
    selectedInfo.textContent = 'No seats selected';
    proceedPaymentBtn.disabled = true;
  }else{
    const total = state.selectedSeats.reduce((s,x)=>s + (x.price||0),0);
    selectedInfo.textContent = `${state.selectedSeats.length} seat(s) — ₹${total}`;
    proceedPaymentBtn.disabled = false;
  }
}

proceedPaymentBtn.addEventListener('click', ()=>{
  // show payment summary
  const seats = state.selectedSeats.map(s=>s.id).join(', ');
  const total = state.selectedSeats.reduce((s,x)=>s + (x.price||0),0);
  paymentSummary.textContent = `${state.selectedMovie.title} — Seats: ${seats} — Amount: ₹${total}`;
  show(screens.payment);
});

backToMoviesBtn.addEventListener('click', ()=>{
  state.selectedSeats = [];
  show(screens.movies);
});

backToSeatsBtn.addEventListener('click', ()=>{
  show(screens.seats);
});

// Dummy payment
payNowBtn.addEventListener('click', ()=>{
  // pretend payment succeeds
  const movieId = state.selectedMovie.id;
  if(!state.occupiedSeats[movieId]) state.occupiedSeats[movieId]=[];
  // add selected seats ids to occupied
  const ids = state.selectedSeats.map(s=>s.id);
  state.occupiedSeats[movieId] = state.occupiedSeats[movieId].concat(ids);
  saveBookings();
  showConfirmation();
});

function showConfirmation(){
  const seats = state.selectedSeats.join(', ');
  const total = state.selectedSeats.length * state.selectedMovie.price;
  const details = {
    movie: state.selectedMovie.title,
  seats: state.selectedSeats.map(s=>s.id),
  seatDetails: state.selectedSeats.slice(),
  amount: total,
    mobile: state.user?.mobile || 'Unknown',
    time: new Date().toLocaleString()
  };
  confirmationDetails.innerHTML = `
    <div><strong>Movie:</strong> ${details.movie}</div>
    <div><strong>Seats:</strong> ${details.seats.join(', ')}</div>
    <div><strong>Amount:</strong> ₹${details.amount}</div>
    <div><strong>Mobile:</strong> ${details.mobile}</div>
    <div><strong>Booked at:</strong> ${details.time}</div>
  `;
  // store last booking and append to bookings list
  const existing = JSON.parse(localStorage.getItem('bookings_list_v1')||'[]');
  existing.push(details);
  localStorage.setItem('bookings_list_v1', JSON.stringify(existing));
  localStorage.setItem('last_booking_v1', JSON.stringify(details));
  show(screens.confirmation);
}

backToListBtn.addEventListener('click', ()=>{
  state.selectedSeats = [];
  state.selectedMovie = null;
  renderMovies();
  show(screens.movies);
});

// Bookings screen
const bookingsBtn = document.getElementById('bookings-btn');
const bookingsScreen = document.getElementById('bookings-screen');
const bookingsListEl = document.getElementById('bookings-list');
const backToMoviesFromBookings = document.getElementById('back-to-movies-from-bookings');

bookingsBtn?.addEventListener('click', ()=>{
  renderBookings();
  show(bookingsScreen);
});

backToMoviesFromBookings?.addEventListener('click', ()=>{
  show(screens.movies);
});

function renderBookings(){
  bookingsListEl.innerHTML = '';
  const list = JSON.parse(localStorage.getItem('bookings_list_v1')||'[]');
  if(list.length===0){
    bookingsListEl.innerHTML = '<div class="muted">No bookings yet</div>';
    return;
  }
  list.slice().reverse().forEach((b, idx)=>{
    const item = document.createElement('div'); item.className='booking-item';
    item.innerHTML = `
      <div><strong>${b.movie}</strong> — ₹${b.amount}</div>
      <div>Seats: ${b.seats.join(', ')} • ${b.time}</div>
      <div>Mobile: ${b.mobile}</div>
      <div style="display:flex;gap:8px">
        <button class="view-booking">View</button>
        <button class="rebook-booking">Rebook</button>
      </div>
    `;
    const viewBtn = item.querySelector('.view-booking');
    const rebookBtn = item.querySelector('.rebook-booking');
    viewBtn.addEventListener('click', ()=>{ viewBooking(b); });
    rebookBtn.addEventListener('click', ()=>{ rebookBooking(b); });
    bookingsListEl.appendChild(item);
  });
}

function viewBooking(b){
  // find movie by title
  const m = MOVIES.find(x=>x.title===b.movie);
  if(!m){ alert('Original movie not found in catalog'); return; }
  // prepare seat map and highlight booked seats (occupied)
  state.selectedMovie = m;
  state.selectedSeats = b.seats.slice();
  seatsMovieTitle.textContent = `Your Booking — ${m.title}`;
  renderSeatMap(m.id);
  // mark user's seats visually with a special class
  // after render, add 'selected' class to seats in b.seats and 'occupied' remain occupied
  Array.from(seatMapEl.querySelectorAll('.seat')).forEach(el=>{
    const s = el.dataset.seat;
    if(b.seats.includes(s)){
      el.classList.remove('available');
      el.classList.add('selected');
    }
    // disable click
    el.style.pointerEvents = 'none';
  });
  // show confirmation-style screen but reuse seats screen
  selectedInfo.textContent = `${b.seats.length} seat(s) — ₹${b.amount}`;
  proceedPaymentBtn.disabled = true;
  show(screens.seats);
}

// Rebook: attempt to pre-select the same seats if available and let user proceed
function rebookBooking(b){
  const m = MOVIES.find(x=>x.title===b.movie);
  if(!m){ alert('Original movie not found in catalog'); return; }
  state.selectedMovie = m;
  // render current seat map (which reads state.occupiedSeats)
  renderSeatMap(m.id);
  const occupied = new Set((state.occupiedSeats[m.id]||[]));
  const unavailable = [];
  state.selectedSeats = [];
  // mark seats that are still available as selected
  Array.from(seatMapEl.querySelectorAll('.seat')).forEach(el=>{
    const s = el.dataset.seat;
    if(b.seats.includes(s)){
      if(occupied.has(s)){
        // seat taken
        el.classList.remove('available'); el.classList.add('occupied');
        unavailable.push(s);
      }else{
        el.classList.remove('available'); el.classList.add('selected');
        state.selectedSeats.push(s);
      }
    }
    // ensure seats are clickable for rebooking
    el.style.pointerEvents = '';
  });
  updateSelectedInfo();
  show(screens.seats);
  if(unavailable.length>0){
    alert('Some seats from the original booking are no longer available and were skipped: ' + unavailable.join(', '));
  }
}

// On load: restore session/bookings
(function init(){
  loadBookings();
  // if user stored
  const userRaw = localStorage.getItem('user_v1');
  if(userRaw){
    state.user = JSON.parse(userRaw);
    loadMoviesScreen();
  }else{
    show(screens.login);
  }
})();
