// script.js — extracted from inline demo HTML
(() => {
    'use strict';

    // Demo candidate data
    const candidates = [
        { id: 'c1', name: 'William Ruto', party: 'United Alliance Democracy', bio: 'Focus on education and renewable energy.' },
        { id: 'c2', name: 'Rigathi Gachagua', party: 'Democratic Action Party Of Kenya', bio: 'Local business leader, jobs & infrastructure.' },
        { id: 'c3', name: 'Uhuru Kenyatta', party: 'Jubilee Party', bio: 'Climate action and community healthcare.' }
    ];

    // Storage keys
    const VOTED_KEY = 'ovs_demo_voted';
    const VOTES_KEY = 'ovs_demo_votes';
    const VOTER_KEY = 'ovs_demo_voter';

    // Ensure code runs after DOM ready
    function ready(fn) {
        if (document.readyState !== 'loading') fn();
        else document.addEventListener('DOMContentLoaded', fn);
    }

    ready(() => {
        // Elements
        const statusEl = document.getElementById('status');
        const loginForm = document.getElementById('loginForm');
        const voterNameInput = document.getElementById('voterName');
        const voterIdInput = document.getElementById('voterId');
        const signInBtn = document.getElementById('signInBtn');
        const signOutBtn = document.getElementById('signOutBtn');
        const voterInfo = document.getElementById('voterInfo');
        const voterAvatar = document.getElementById('voterAvatar');
        const voterDisplay = document.getElementById('voterDisplay');
        const voterIdDisplay = document.getElementById('voterIdDisplay');

        const candidatesList = document.getElementById('candidatesList');
        const ballotForm = document.getElementById('ballotForm');
        const voteBtn = document.getElementById('voteBtn');
        const previewBtn = document.getElementById('previewBtn');
        const resetBtn = document.getElementById('resetBtn');

        const resultsList = document.getElementById('resultsList');

        // Initialize or load votes
        function loadVotes(){
            let votes = localStorage.getItem(VOTES_KEY);
            if (!votes) {
                const initial = {};
                candidates.forEach(c => initial[c.id] = 0);
                localStorage.setItem(VOTES_KEY, JSON.stringify(initial));
                return initial;
            }
            try { return JSON.parse(votes); } catch(e){ return {}; }
        }

        function saveVotes(obj){
            localStorage.setItem(VOTES_KEY, JSON.stringify(obj));
        }

        // Render candidate options
        function renderCandidates(){
            candidatesList.innerHTML = '';
            candidates.forEach(c => {
                const div = document.createElement('div');
                div.className = 'candidate';
                div.innerHTML = `
                    <input type="radio" id="${c.id}" name="candidate" value="${c.id}" style="margin-right:8px" />
                    <div class="avatar">${c.name.split(' ').map(n=>n[0]).slice(0,2).join('')}</div>
                    <div class="meta">
                        <div class="name">${c.name} <span style="font-weight:600;color:var(--muted);font-size:12px"> — ${c.party}</span></div>
                        <div class="desc">${c.bio}</div>
                    </div>
                `;
                div.addEventListener('click', (e) => {
                    if (e.target.tagName !== 'INPUT') {
                        const input = div.querySelector('input[type="radio"]');
                        input.checked = true;
                        updateButtons();
                    }
                });
                candidatesList.appendChild(div);
            });
        }

        // Render results bars
        function renderResults(){
            const votes = loadVotes();
            const total = Object.values(votes).reduce((a,b)=>a+b,0) || 0;
            resultsList.innerHTML = '';
            candidates.forEach(c=>{
                const count = votes[c.id] || 0;
                const percent = total ? Math.round((count/total)*100) : 0;
                const row = document.createElement('div');
                row.style.marginBottom = '12px';
                row.innerHTML = `
                    <div style="display:flex;justify-content:space-between;align-items:center">
                        <div style="font-weight:700">${c.name}</div>
                        <div style="color:var(--muted);font-size:13px">${count} vote${count!==1?'s':''} • ${percent}%</div>
                    </div>
                    <div class="bar" aria-hidden="true"><i style="width:${percent}%;"></i></div>
                `;
                resultsList.appendChild(row);
            });
        }

        // Update buttons enabled state
        function updateButtons(){
            const selected = ballotForm.querySelector('input[name="candidate"]:checked');
            voteBtn.disabled = !selected || !isSignedIn();
            previewBtn.disabled = !selected || !isSignedIn();
        }

        // Simple avatar from name, update voter card
        function updateVoterCard(voter){
            if (!voter) {
                voterInfo.style.display = 'none';
                statusEl.textContent = 'Not signed in';
                signOutBtn.style.display = 'none';
                loginForm.style.display = '';
                return;
            }
            const initials = voter.name.split(' ').map(n=>n[0]).slice(0,2).join('');
            voterAvatar.textContent = initials;
            voterDisplay.textContent = voter.name;
            voterIdDisplay.textContent = voter.id;
            voterInfo.style.display = '';
            statusEl.textContent = 'Signed in';
            signOutBtn.style.display = '';
            loginForm.style.display = 'none';
        }

        function isSignedIn(){
            return !!localStorage.getItem(VOTER_KEY);
        }

        function getVoter(){
            const raw = localStorage.getItem(VOTER_KEY);
            if (!raw) return null;
            try { return JSON.parse(raw); } catch(e){ return null; }
        }

        // Sign-in handler
        loginForm.addEventListener('submit', (e)=>{
            e.preventDefault();
            const name = voterNameInput.value.trim();
            const id = voterIdInput.value.trim();
            if (!name || !id) return;
            const voter = { name, id, ts: Date.now() };
            localStorage.setItem(VOTER_KEY, JSON.stringify(voter));
            updateVoterCard(voter);
            updateButtons();
        });

        signOutBtn.addEventListener('click', ()=>{
            localStorage.removeItem(VOTER_KEY);
            updateVoterCard(null);
            updateButtons();
        });

        // Select change handler
        ballotForm.addEventListener('change', updateButtons);

        // Preview vote
        previewBtn.addEventListener('click', ()=>{
            const selected = ballotForm.querySelector('input[name="candidate"]:checked');
            if (!selected) return;
            const cand = candidates.find(c=>c.id===selected.value);
            alert('Preview\n\nYou are about to vote for: ' + cand.name + ' — ' + cand.party + '\n\nClick Cast vote to confirm.');
        });

        // Cast vote with confirmation and single-vote enforcement
        voteBtn.addEventListener('click', ()=>{
            if (!isSignedIn()) { alert('Please sign in before voting.'); return; }

            if (localStorage.getItem(VOTED_KEY)) {
                alert('You have already voted in this browser.');
                return;
            }

            const selected = ballotForm.querySelector('input[name="candidate"]:checked');
            if (!selected) { alert('Choose a candidate first.'); return; }

            const cand = candidates.find(c=>c.id===selected.value);
            const ok = confirm('Confirm vote\n\nCast your vote for: ' + cand.name + ' — ' + cand.party + '?');
            if (!ok) return;

            const votes = loadVotes();
            votes[cand.id] = (votes[cand.id]||0) + 1;
            saveVotes(votes);

            // mark voted
            localStorage.setItem(VOTED_KEY, JSON.stringify({ ts: Date.now(), voter: getVoter() }));

            // UI updates
            alert('Vote recorded. Thank you!');
            updateButtons();
            renderResults();
        });

        // Reset demo data (with confirmation)
        resetBtn.addEventListener('click', ()=>{
            if (!confirm('Reset demo data? This will clear votes and sign-in state in this browser.')) return;
            localStorage.removeItem(VOTES_KEY);
            localStorage.removeItem(VOTED_KEY);
            localStorage.removeItem(VOTER_KEY);
            voterNameInput.value = '';
            voterIdInput.value = '';
            renderCandidates();
            updateVoterCard(null);
            renderResults();
            updateButtons();
        });

        // On load
        (function init(){
            renderCandidates();
            renderResults();
            const voter = getVoter();
            if (voter) updateVoterCard(voter);
            if (localStorage.getItem(VOTED_KEY)) {
                statusEl.textContent = 'Already voted';
            }
            // Accessibility: keyboard navigation for candidate divs
            candidatesList.querySelectorAll('.candidate').forEach((div) => {
                div.setAttribute('tabindex', '0');
                div.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        const input = div.querySelector('input[type="radio"]');
                        input.checked = true;
                        updateButtons();
                    }
                });
            });
            updateButtons();
        })();

        // Keep UI consistent if storage changed in another tab
        window.addEventListener('storage', (e)=>{
            if ([VOTES_KEY, VOTED_KEY, VOTER_KEY].includes(e.key)) {
                renderResults();
                const voter = getVoter();
                updateVoterCard(voter);
                updateButtons();
            }
        });
    });
})();