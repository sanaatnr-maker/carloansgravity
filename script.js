document.addEventListener('DOMContentLoaded', () => {
    // --- State & Elements ---
    let state = {
        price: 50000,
        downPayment: 10000,
        apr: 4.5,
        termMonths: 60
    };

    const elements = {
        inputs: {
            price: document.getElementById('price'),
            downPayment: document.getElementById('down-payment'),
            apr: document.getElementById('interest-rate')
        },
        displays: {
            price: document.getElementById('price-display'),
            downPayment: document.getElementById('dp-display'),
            apr: document.getElementById('apr-display')
        },
        results: {
            monthlyPayment: document.getElementById('monthly-payment'),
            principal: document.getElementById('principal-amount'),
            totalInterest: document.getElementById('total-interest'),
            totalCost: document.getElementById('total-cost'),
            chartCenterText: document.getElementById('total-loan-text')
        },
        termBtns: document.querySelectorAll('.term-btn'),
        maxDpLabel: document.getElementById('max-dp-label')
    };

    let loanChart;

    // --- Formatting Utilities ---
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0
        }).format(value);
    };

    const formatPercent = (value) => {
        return value.toFixed(1) + '%';
    };

    // --- Calculation Logic ---
    const calculateLoan = () => {
        // Validation & Constraints
        if (state.downPayment > state.price) {
            state.downPayment = state.price;
            elements.inputs.downPayment.value = state.downPayment;
            elements.displays.downPayment.textContent = formatCurrency(state.downPayment);

            const dpMin = parseFloat(elements.inputs.downPayment.min) || 0;
            const dpMax = parseFloat(elements.inputs.downPayment.max) || 100;
            const dpPercentage = ((state.downPayment - dpMin) / (dpMax - dpMin)) * 100;
            elements.inputs.downPayment.style.background = `linear-gradient(to right, #d4af37 0%, #d4af37 ${dpPercentage}%, #2a2a2c ${dpPercentage}%, #2a2a2c 100%)`;
        }

        elements.inputs.downPayment.max = state.price;
        elements.maxDpLabel.textContent = formatCurrency(state.price);

        const principal = state.price - state.downPayment;

        let monthlyPayment, totalInterest, totalCost;

        if (principal <= 0) {
            monthlyPayment = 0;
            totalInterest = 0;
            totalCost = 0;
        } else if (state.apr === 0) {
            monthlyPayment = principal / state.termMonths;
            totalInterest = 0;
            totalCost = principal;
        } else {
            const monthlyRate = (state.apr / 100) / 12;
            const term = state.termMonths;

            // Formula: M = P [ i(1 + i)^n ] / [ (1 + i)^n - 1 ]
            const mathPow = Math.pow(1 + monthlyRate, term);
            monthlyPayment = principal * ((monthlyRate * mathPow) / (mathPow - 1));

            totalCost = monthlyPayment * term;
            totalInterest = totalCost - principal;
        }

        updateResults(monthlyPayment, principal, totalInterest, totalCost);
        updateChart(principal, totalInterest);
    };

    const updateResults = (monthly, principal, interest, cost) => {
        // Add subtle animation scale effect
        elements.results.monthlyPayment.style.transform = "scale(1.05)";
        setTimeout(() => {
            elements.results.monthlyPayment.style.transform = "scale(1)";
        }, 150);

        elements.results.monthlyPayment.textContent = formatCurrency(Math.round(monthly));
        elements.results.principal.textContent = formatCurrency(Math.round(principal));
        elements.results.totalInterest.textContent = formatCurrency(Math.round(interest));
        elements.results.totalCost.textContent = formatCurrency(Math.round(cost));

        // Update Chart Center Text
        elements.results.chartCenterText.textContent = formatCurrency(Math.round(principal));
    };

    // --- Init Chart.js ---
    const initChart = () => {
        const ctx = document.getElementById('loanChart').getContext('2d');

        Chart.defaults.color = '#9a9a9f';
        Chart.defaults.font.family = "'Outfit', sans-serif";

        loanChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Principal', 'Total Interest'],
                datasets: [{
                    data: [1, 0], // Initial dummy values
                    backgroundColor: [
                        '#ffffff', // White
                        '#d4af37'  // Luxury Gold
                    ],
                    borderWidth: 0,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                cutout: '80%', // Thin premium donut
                plugins: {
                    legend: {
                        display: false // We use our own custom legend/grid
                    },
                    tooltip: {
                        backgroundColor: 'rgba(22, 22, 24, 0.9)',
                        titleColor: '#d4af37',
                        bodyColor: '#ffffff',
                        borderColor: 'rgba(212, 175, 55, 0.2)',
                        borderWidth: 1,
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function (context) {
                                let label = context.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed !== null) {
                                    label += formatCurrency(context.parsed);
                                }
                                return label;
                            }
                        }
                    }
                },
                animation: {
                    animateScale: true,
                    animateRotate: true
                }
            }
        });
    };

    const updateChart = (principal, interest) => {
        if (!loanChart) return;
        loanChart.data.datasets[0].data = [principal, interest];
        loanChart.update();
    };

    // --- Event Listeners ---

    // Generic slider update handler
    const handleSliderInput = (inputEl, displayEl, stateKey, formatter) => {
        const val = parseFloat(inputEl.value);
        state[stateKey] = val;
        displayEl.textContent = formatter(val);

        // Calculate gradient track background based on current value percentage
        const min = parseFloat(inputEl.min) || 0;
        const max = parseFloat(inputEl.max) || 100;
        const percentage = ((val - min) / (max - min)) * 100;
        inputEl.style.background = `linear-gradient(to right, #d4af37 0%, #d4af37 ${percentage}%, #2a2a2c ${percentage}%, #2a2a2c 100%)`;

        calculateLoan();
    };

    elements.inputs.price.addEventListener('input', (e) => {
        handleSliderInput(e.target, elements.displays.price, 'price', formatCurrency);
    });

    elements.inputs.downPayment.addEventListener('input', (e) => {
        handleSliderInput(e.target, elements.displays.downPayment, 'downPayment', formatCurrency);
    });

    elements.inputs.apr.addEventListener('input', (e) => {
        handleSliderInput(e.target, elements.displays.apr, 'apr', formatPercent);
    });

    // Term Buttons
    elements.termBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Remove active from all
            elements.termBtns.forEach(b => b.classList.remove('active'));
            // Add active to clicked
            e.target.classList.add('active');

            state.termMonths = parseInt(e.target.getAttribute('data-months'), 10);
            calculateLoan();
        });
    });

    // --- Bootstrapping ---
    initChart();

    // Initial UI Setup for Sliders
    const setupInitialSliderBackground = (inputEl) => {
        const val = parseFloat(inputEl.value);
        const min = parseFloat(inputEl.min) || 0;
        const max = parseFloat(inputEl.max) || 100;
        const percentage = ((val - min) / (max - min)) * 100;
        inputEl.style.background = `linear-gradient(to right, #d4af37 0%, #d4af37 ${percentage}%, #2a2a2c ${percentage}%, #2a2a2c 100%)`;
    };

    setupInitialSliderBackground(elements.inputs.price);
    setupInitialSliderBackground(elements.inputs.downPayment);
    setupInitialSliderBackground(elements.inputs.apr);

    calculateLoan();
});
