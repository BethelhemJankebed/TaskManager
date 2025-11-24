// login.js
const card = document.getElementById('card');
const tabLogin = document.getElementById('tab-login');
const tabSignup = document.getElementById('tab-signup');
const formLogin = document.getElementById('form-login');
const nextBtn = document.getElementById('next-btn');

function setLoginActive(){ tabLogin.classList.add('active'); tabSignup.classList.remove('active'); card.classList.add('login-active'); card.classList.remove('signup-active'); }

function goToSignup(){ window.location.href = '../signup/index.html'; }

tabLogin.addEventListener('click', setLoginActive);
tabSignup.addEventListener('click', goToSignup);

formLogin.addEventListener('submit', function(e){
	e.preventDefault();
	const email = document.getElementById('login-email').value.trim();
	const pw = document.getElementById('login-password').value;
	if(!email || !pw){ alert('Please enter your email and password.'); return; }
	nextBtn.disabled = true; const prev = nextBtn.textContent; nextBtn.textContent = 'Loading...';

	// derive a simple display name from the email local-part
	function deriveNameFromEmail(em){
		const local = (em.split('@')[0] || 'User').replace(/[._\-]+/g,' ');
		return local.split(' ').map(s=> s.charAt(0).toUpperCase()+s.slice(1)).join(' ');
	}

	// save the user info to localStorage so the dashboard can read it
	const user = { email: email, name: deriveNameFromEmail(email) };
	try{ localStorage.setItem('tm_user', JSON.stringify(user)); }catch(e){ /* ignore */ }

	// fake auth delay then redirect to dashboard (root index)
	setTimeout(function(){
		// mark button back (not really needed since we navigate)
		nextBtn.disabled = false; nextBtn.textContent = prev;
		// redirect to root index which now contains the dashboard
		window.location.href = '../../index.html';
	}, 600);
});
