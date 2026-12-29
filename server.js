const express = require('express');
const path = require('node:path');

const app = express();
const port = process.env.PORT || 3000;

// Edit this catalog to update the method explorer, services page, and contact dropdown.
const services = [
  {
    id: 'operations-research',
    name: 'Operations Research',
    description: 'Design better operating decisions when staff, capital, time, and capacity are limited.',
    topics: [
      ['Linear & Integer Programming', 'Find the best feasible mix of activities under shared limits. Integer decisions account for whole units such as vehicles, shifts, and facilities.', 'Build a weekly production plan that meets demand without exceeding machine capacity.'],
      ['Transportation & Assignment', 'Match shipments, workers, or jobs to available destinations and resources. Compare the cost of different allocations while meeting coverage requirements.', 'Assign deliveries to available depots by lane cost, dock capacity, and promised delivery time.'],
      ['PERT/CPM Network Analysis', 'Map project dependencies and identify activities that determine the finish date. Test where schedule buffers matter most when duration estimates are uncertain.', 'Find which approvals and installation tasks could delay a factory commissioning.'],
      ['Queuing Theory', 'Estimate waits, utilization, and bottlenecks as demand and service times vary. Use the estimates to size capacity against a service target.', 'Size the number of intake desks needed to keep peak-hour wait times within target.'],
      ['Inventory Control (EOQ)', 'Balance order setup costs, carrying costs, and stockout exposure. Translate demand and replenishment assumptions into order quantities and reorder rules.', 'Set reorder points and order sizes for spare parts across a maintenance network.'],
      ['Discrete-Event Simulation', 'Model an operation as a sequence of events, from arrivals through handoffs and exceptions. Compare operating policies before changing the real system.', 'Evaluate alternate staffing and triage rules in a hospital emergency department.'],
      ['Game Theory', 'Analyze decisions whose outcomes depend on what competitors or counterparties do. Compare strategies under plausible responses and incentives.', 'Assess how suppliers might respond to alternative contract terms in a procurement tender.'],
      ['Decision Theory', 'Compare decisions against possible outcomes, probabilities, and business preferences. Estimate when gathering more information is worth the cost.', 'Choose whether to run a pilot before committing capital to a new distribution site.'],
    ],
  },
  {
    id: 'optimization-theory',
    name: 'Optimization Theory',
    description: 'Find implementable trade-offs across competing goals, uncertain inputs, and operating constraints.',
    topics: [
      ['Convex & Non-Convex Optimization', 'Match the solution strategy to the structure of the objective and constraints. Quantify solution quality when complex interactions make the search harder.', 'Tune an industrial process to reduce energy use while maintaining output quality.'],
      ['Stochastic & Robust Optimization', 'Plan against several possible futures or a defined range of adverse outcomes. Measure the cost of extra resilience against a plan based on one forecast.', 'Allocate backup capacity for a distribution network exposed to variable demand and lead times.'],
      ['Dynamic Programming', 'Make a sequence of linked decisions by tracking how each choice changes future options. Use recurring structure to compare policies over time.', 'Plan battery charging and discharge across a day of changing energy prices.'],
      ['Multi-Objective Optimization', 'Map the feasible trade-offs between objectives such as margin, service, and emissions. Give stakeholders a set of choices they can compare on the same terms.', 'Compare fleet plans by operating cost, delivery reliability, and carbon footprint.'],
      ['Combinatorial Optimization', 'Search large sets of discrete combinations under practical constraints. Find feasible schedules, routes, or allocations with a clear objective.', 'Sequence jobs on machines with tooling changes, due dates, and shared operators.'],
      ['Metaheuristics (Genetic Algorithms, Simulated Annealing)', 'Explore difficult solution spaces when exact search is too slow for the planning window. Benchmark candidate solutions against existing rules and simpler baselines.', 'Build a feasible route plan for a large field-service territory with complex appointment windows.'],
      ['Gradient-Based Methods', 'Use information about how the objective changes to guide continuous adjustments. Monitor convergence and test sensitivity to the starting point.', 'Calibrate a demand model by minimizing forecast error over historical observations.'],
    ],
  },
  {
    id: 'statistics',
    name: 'Statistics & Forecasting',
    description: 'Turn data into forecasts, reliable estimates, and evidence for decisions.',
    topics: [
      ['Predictive Modeling', 'Estimate future outcomes using the information available at decision time. Test performance on held-out data and monitor changes after deployment.', 'Flag subscriptions at higher risk of churn so account teams can prioritize outreach.'],
      ['Regression Analysis', 'Estimate how an outcome varies with several measured factors. Communicate uncertainty and check whether assumptions hold for the intended decision.', 'Measure how price, promotions, and location relate to weekly product demand.'],
      ['Bayesian Inference', 'Combine prior knowledge with new observations and update the resulting uncertainty as evidence arrives. Share estimates across groups when individual samples are small.', 'Update failure-rate estimates for parts from several sites as new maintenance data arrives.'],
      ['Time Series Forecasting', 'Model trend, seasonality, and recurring patterns in ordered data. Report prediction intervals so teams can plan for a range of outcomes.', 'Forecast hourly demand to support the next month of call-center staffing.'],
      ['Multivariate Analysis', 'Study several related measures together to uncover structure that single metrics miss. Summarize correlated signals into clearer patterns.', 'Segment products by demand variability, margin, and replenishment behavior.'],
    ],
  },
  {
    id: 'actuarial-science',
    name: 'Actuarial Science',
    description: 'Measure financial risk and understand how uncertainty affects future obligations.',
    topics: [
      ['Stochastic Risk Modeling', 'Simulate how frequency, severity, and dependence affect a portfolio of obligations. Compare typical outcomes with adverse tail scenarios.', 'Estimate how clustered claims could change an insurer’s aggregate annual loss distribution.'],
      ['Loss Reserving', 'Estimate the cost of claims that are unsettled or yet to be reported. Reconcile the chosen reserve with emerging experience and explain the range of outcomes.', 'Build a reserve range from paid and incurred claims triangles by line of business.'],
      ['Pricing & Underwriting', 'Estimate expected loss and cost to inform pricing and risk selection. Test rate indications against portfolio mix, credibility, and expected margin.', 'Compare the effect of revised rating factors across segments of a commercial insurance book.'],
      ['Survival Analysis', 'Model the time until an event while accounting for records that end before the event occurs. Estimate how risk changes over time and across groups.', 'Project policy lapse timing using both terminated and still-active contracts.'],
      ['Solvency Assessment', 'Compare available capital with potential losses under a defined set of stresses. Identify which exposures drive the largest capital shortfalls.', 'Stress-test an insurer’s capital position under higher claims severity and lower investment returns.'],
    ],
  },
];

const contactFields = { name: 100, email: 254, company: 150, interest: 40, message: 3000 };

const plans = [
  {
    id: 'diagnostic', name: 'Diagnostic', price: '$1,500', timeline: '1–2 weeks',
    description: 'Define one decision and find out whether your data can support a model.',
    deliverables: ['Stakeholder working session', 'Data and assumptions review', 'Decision brief and next steps'],
  },
  {
    id: 'model-pilot', name: 'Model Pilot', price: '$5,500', timeline: '3–5 weeks', featured: true,
    description: 'Test one model against your current approach before committing to a rollout.',
    deliverables: ['Working prototype for one use case', 'Baseline and scenario comparison', 'Results review and pilot handoff'],
  },
  {
    id: 'implementation', name: 'Implementation', price: '$15,000', timeline: '6–10 weeks',
    description: 'Put a validated model into a workflow your team can run and maintain.',
    deliverables: ['Production-ready model for an agreed workflow', 'Integration and acceptance testing', 'Documentation and team training'],
  },
  {
    id: 'advisory', name: 'Ongoing Advisory', price: null, timeline: 'Monthly or project-based',
    description: 'Get recurring quantitative support across decisions, teams, or models.',
    deliverables: ['Agreed review cadence and priorities', 'Model monitoring and recalibration', 'Scenario analysis and decision support'],
  },
];

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false, limit: '64kb', parameterLimit: 20 }));
app.locals.services = services;

function renderContact(res, { form = {}, error = '', sent = false, plan = null } = {}) {
  res.render('contact', { title: 'Contact | Optizma', page: 'contact', form, error, sent, plan });
}

app.get('/', (req, res) => {
  if (req.query.contact === 'sent') return res.redirect('/contact?sent=1#contact');
  res.render('index', { title: 'Optizma | Quantitative Consulting', page: 'home' });
});

app.get('/services', (_req, res) => {
  res.render('services', { title: 'Services | Optizma', page: 'services' });
});

app.get('/work', (_req, res) => {
  res.render('work', { title: 'Our Work | Optizma', page: 'work' });
});

app.get('/about', (_req, res) => {
  res.render('about', { title: 'About | Optizma', page: 'about' });
});

app.get('/pricing', (_req, res) => {
  res.render('pricing', { title: 'Pricing | Optizma', page: 'pricing', plans });
});

app.get('/contact', (req, res) => {
  const plan = plans.find(({ id }) => id === req.query.plan);
  renderContact(res, { sent: req.query.sent === '1', plan });
});

app.post('/contact', (req, res) => {
  // Validate on the server too, since browser validation can be bypassed.
  const form = {};
  for (const field of Object.keys(contactFields)) {
    const value = req.body?.[field];
    form[field] = typeof value === 'string' ? value.trim() : '';
  }

  const missingField = !form.name || !form.email || !form.interest || !form.message;
  const tooLong = Object.entries(contactFields).some(([field, limit]) => form[field].length > limit);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const validInterest = services.some(({ id }) => id === form.interest);
  const plan = plans.find(({ id }) => id === req.body?.plan);

  if (missingField || tooLong || !validEmail || !validInterest) {
    res.status(400);
    return renderContact(res, { form, plan, error: 'Check your name, email, area of interest, and message, then try again. Please stay within the field limits.' });
  }

  // Starter behavior: submissions appear in the terminal running the server.
  console.log('Optizma contact submission:', JSON.stringify(plan ? { ...form, plan: plan.id } : form));

  // Redirect so refreshing the confirmation page does not resubmit the form.
  res.redirect(303, '/contact?sent=1#contact');
});

app.listen(port, () => {
  console.log(`Optizma is running at http://localhost:${port}`);
});
