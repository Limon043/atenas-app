document.addEventListener('DOMContentLoaded', () => {
    const splashScreen = document.getElementById('splash-screen');
    const dashboard = document.getElementById('dashboard');
    const navView = document.getElementById('navigation-view');
    const budgetView = document.getElementById('budget-view');
    const infoView = document.getElementById('info-view');
    const photosView = document.getElementById('photos-view');
    const stepsContainer = document.getElementById('steps-container');
    const daySelector = document.getElementById('day-selector');
    
    // Modal
    const historyModal = document.getElementById('history-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalText = document.getElementById('modal-text');
    
    let itineraryData = []; 

    // --- CARGA DE DATOS ---
    async function loadItinerary() {
        try {
            const response = await fetch('data/itinerary.json');
            const data = await response.json();
            itineraryData = data.days;
            
            daySelector.innerHTML = '';
            itineraryData.forEach((day, index) => {
                const option = document.createElement('option');
                option.value = index;
                option.textContent = day.displayDate;
                daySelector.appendChild(option);
            });

            daySelector.addEventListener('change', (e) => renderDay(e.target.value));
            renderDay(0);
        } catch (error) {
            console.error("Error cargando el JSON:", error);
        }
    }

    function renderDay(index) {
        const selectedPlan = itineraryData[index];
        window.currentDaySteps = selectedPlan.steps; 

        document.getElementById('weather-text').textContent = selectedPlan.weather;
        document.querySelector('.departure-time strong').textContent = selectedPlan.recommendedDeparture;
        
        const checklist = document.querySelector('.checklist');
        checklist.innerHTML = '';
        selectedPlan.highlights.forEach(item => {
            checklist.innerHTML += `<li><span class="check">✔</span> ${item}</li>`;
        });

        stepsContainer.innerHTML = '';
        selectedPlan.steps.forEach((step, stepIndex) => {
            let linksHTML = '';
            if ((step.links && step.links.length > 0) || step.history) {
                linksHTML = '<div class="step-links">';
                if (step.history) {
                    linksHTML += `<button onclick="openHistory(${stepIndex})" class="link-btn" style="background: var(--gold); color: #000; border-color: var(--gold); cursor:pointer;">📖 Historia</button>`;
                }
                if (step.links) {
                    step.links.forEach(link => {
                        linksHTML += `<a href="${link.url}" target="_blank" class="link-btn">${link.text}</a>`;
                    });
                }
                linksHTML += '</div>';
            }

            stepsContainer.innerHTML += `
                <div class="step-card">
                    <div class="step-icon">${step.icon}</div>
                    <div class="step-content">
                        <span class="step-time">${step.time}</span>
                        <h4 class="step-title">${step.title}</h4>
                        <p class="step-desc">${step.desc}</p>
                        ${linksHTML}
                    </div>
                </div>
            `;
        });
    }

    window.openHistory = (stepIndex) => {
        const step = window.currentDaySteps[stepIndex];
        modalTitle.textContent = step.title;
        modalText.innerHTML = step.history;
        historyModal.classList.remove('hidden');
    };
    document.getElementById('close-modal').addEventListener('click', () => historyModal.classList.add('hidden'));
    historyModal.addEventListener('click', (e) => {
        if(e.target === historyModal) historyModal.classList.add('hidden');
    });

    // --- NAVEGACIÓN ---
    function showView(viewElement) {
        dashboard.style.display = 'none';
        viewElement.classList.remove('hidden');
        window.scrollTo(0,0);
    }
    function hideView(viewElement) {
        viewElement.classList.add('hidden');
        dashboard.style.display = 'block';
    }

    document.getElementById('btn-enter').addEventListener('click', () => {
        splashScreen.classList.add('fade-out');
        setTimeout(() => { splashScreen.style.display = 'none'; dashboard.classList.remove('hidden'); }, 500);
    });

    document.getElementById('btn-start-day').addEventListener('click', () => showView(navView));
    document.getElementById('btn-back').addEventListener('click', () => hideView(navView));
    document.getElementById('btn-info').addEventListener('click', () => showView(infoView));
    document.getElementById('btn-back-info').addEventListener('click', () => hideView(infoView));
    document.getElementById('btn-fotos').addEventListener('click', () => showView(photosView));
    document.getElementById('btn-back-photos').addEventListener('click', () => hideView(photosView));

    // --- PRESUPUESTO MATEMÁTICO ---
    const FIXED_COST = 1547.34;
    const TOTAL_BUDGET = 2500;
    const DEFAULT_FOOD = { '2026-07-08': 75, '2026-07-09': 75, '2026-07-10': 75, '2026-07-11': 140, '2026-07-12': 65, '2026-07-13': 100, '2026-07-14': 30 };
    const DAY_LABELS = { '2026-07-08': 'Día 08', '2026-07-09': 'Día 09', '2026-07-10': 'Día 10', '2026-07-11': 'Día 11', '2026-07-12': 'Día 12', '2026-07-13': 'Día 13', '2026-07-14': 'Día 14' };
    
    let expenses = JSON.parse(localStorage.getItem('atenas-app-v4')) || [];

    document.getElementById('btn-open-budget').addEventListener('click', () => { showView(budgetView); renderBudget(); });
    document.getElementById('btn-back-budget').addEventListener('click', () => hideView(budgetView));

    function renderBudget() {
        const varSpent = expenses.reduce((sum, e) => sum + e.amount, 0);
        const rem = TOTAL_BUDGET - FIXED_COST - varSpent;
        
        const remEl = document.getElementById('kpi-rem');
        remEl.textContent = rem.toFixed(2) + ' €';
        remEl.className = 'kpi-value ' + (rem >= 0 ? 'green' : 'warn');

        const selectedFormDay = document.getElementById('b-day').value;
        const targetFood = DEFAULT_FOOD[selectedFormDay] || 0;
        const foodSpentToday = expenses.filter(e => e.day === selectedFormDay && (e.category === 'Comida' || e.category === 'Cena' || e.category === 'Rooftop')).reduce((s, e) => s + e.amount, 0);
        
        const foodRem = targetFood - foodSpentToday;
        const foodEl = document.getElementById('kpi-food');
        foodEl.textContent = foodRem.toFixed(2) + ' €';
        foodEl.className = 'kpi-value ' + (foodRem >= 0 ? 'green' : 'warn');
        document.getElementById('food-label').textContent = `${DAY_LABELS[selectedFormDay]}. Objetivo inicial: ${targetFood}€`;

        const list = document.getElementById('expense-list');
        list.innerHTML = '';
        expenses.forEach((e, i) => {
            list.innerHTML += `<div class="exp-item"><div><div style="color: var(--navy-dark); font-weight: 600; font-size: 1.1rem;">${e.concept}</div><div style="color: var(--text-muted); font-size: 0.85rem; margin-top: 4px;"><strong style="color: var(--gold);">${DAY_LABELS[e.day]}</strong> · ${e.category}</div></div><div style="display:flex; align-items:center; gap:15px;"><strong style="font-size: 1.2rem;">${e.amount.toFixed(2)} €</strong><button class="exp-del" onclick="removeExp(${i})">X</button></div></div>`;
        });
    }

    document.getElementById('b-day').addEventListener('change', renderBudget);

    window.removeExp = (index) => {
        expenses.splice(index, 1);
        localStorage.setItem('atenas-app-v4', JSON.stringify(expenses));
        renderBudget();
    };

    document.getElementById('btn-add-expense').addEventListener('click', () => {
        const day = document.getElementById('b-day').value;
        const category = document.getElementById('b-category').value;
        const concept = document.getElementById('b-concept').value.trim() || category;
        const amount = parseFloat(document.getElementById('b-amount').value);
        
        if(amount > 0) {
            expenses.push({day, category, concept, amount});
            localStorage.setItem('atenas-app-v4', JSON.stringify(expenses));
            document.getElementById('b-concept').value = '';
            document.getElementById('b-amount').value = '';
            renderBudget();
        }
    });

    loadItinerary();
});