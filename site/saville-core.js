/* Original practice questions for Career Hub. No proprietary assessment items.
 * Generators accept a seeded random source supplied by saville.js.
 */
(() => {
  'use strict';
  const generators = window.SavilleGenerators = window.SavilleGenerators || {};
  const esc = value => String(value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const num = value => Number(value).toLocaleString('en-GB', {maximumFractionDigits: 2});
  const money = value => '£' + Number(value).toLocaleString('en-GB', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const table = (caption, headers, rows) => `<table class="sa-data-table"><caption>${esc(caption)}</caption><thead><tr>${headers.map(x => `<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${rows.map(row => `<tr>${row.map((x, i) => i ? `<td>${esc(x)}</td>` : `<th scope="row">${esc(x)}</th>`).join('')}</tr>`).join('')}</tbody></table>`;
  const note = text => `<p class="sa-data-note">${esc(text)}</p>`;
  const passage = (title, text) => `<article class="sa-passage"><h3>${esc(title)}</h3><p>${esc(text)}</p></article>`;
  function item(rng, data, correct, distractors) {
    const seen = new Set();
    const options = [correct, ...distractors].map(String).filter(value => !seen.has(value) && seen.add(value));
    if (options.length < 3) throw new Error('Insufficient distinct practice options');
    const shuffled = rng.shuffle(options.slice(0, 5));
    return {...data, options: shuffled, answer: shuffled.indexOf(String(correct))};
  }
  function numericItem(rng, data, correct, wrong, format = num) {
    const values = [correct, ...wrong];
    let bump = Math.max(1, Math.abs(correct) * 0.1);
    while (new Set(values.map(format)).size < 5) {
      values.push(correct + bump);
      bump += Math.max(1, Math.abs(correct) * 0.07);
    }
    return item(rng, {...data, explanation: data.steps.join(' '), targetSeconds: data.targetSeconds || 50}, format(correct), values.slice(1).map(format));
  }
  const numericTemplates = [
    function percentageOfTotal(rng, level) {
      const sites = ['North office', 'South office', 'East office'];
      const counts = sites.map(() => rng.int(8, level === 'foundation' ? 18 : 40) * 20);
      const percentages = sites.map(() => rng.pick([15, 20, 25, 30, 35, 40, 45, 60]));
      const a = rng.int(0, 2), b = (a + 1) % 3;
      const total = counts[a] * percentages[a] / 100;
      const second = counts[b] * percentages[b] / 100;
      const harder = level === 'stretch';
      return numericItem(rng, {
        topic: 'Percentages of totals',
        stimulus: table('Training bookings this month', ['Location', 'All bookings', 'Online bookings (%)'], sites.map((site, i) => [site, num(counts[i]), percentages[i] + '%'])),
        prompt: harder ? `How many online bookings were made by ${sites[a]} and ${sites[b]} combined?` : `How many of ${sites[a]}'s bookings were online?`,
        steps: [`${sites[a]}: ${counts[a]} × ${percentages[a]} ÷ 100 = ${num(total)} online bookings.`, ...(harder ? [`${sites[b]}: ${counts[b]} × ${percentages[b]} ÷ 100 = ${num(second)}.`, `Combined: ${num(total)} + ${num(second)} = ${num(total + second)} bookings.`] : [])],
        tip: 'Find the requested row and identify the whole before multiplying by the percentage. Add counts, not percentages, when the totals differ.', targetSeconds: harder ? 55 : 35
      }, harder ? total + second : total, harder ? [total, second, counts[a] + counts[b], (counts[a] + counts[b]) * percentages[a] / 100] : [counts[a] - total, counts[a] * (percentages[a] + 10) / 100, percentages[a], counts[a] + total]);
    },
    function percentageChange(rng, level) {
      const initial = rng.int(8, 35) * 100;
      const change = rng.pick(level === 'foundation' ? [10, 20, 25, 50] : [5, 12, 15, 18, 25, 35]);
      const increase = rng.pick([true, false]);
      const final = initial * (1 + (increase ? change : -change) / 100);
      return numericItem(rng, {
        topic: 'Percentage change',
        stimulus: table('Completed support requests', ['Month', 'Requests'], [['April', num(initial)], ['May', num(final)]]),
        prompt: `What was the percentage ${increase ? 'increase' : 'decrease'} in completed requests from April to May?`,
        steps: [`The ${increase ? 'increase' : 'decrease'} is ${num(Math.abs(final - initial))} requests.`, `Use the original month as the denominator: ${num(Math.abs(final - initial))} ÷ ${num(initial)} × 100 = ${change}%.`],
        tip: 'Percentage change always uses the original value as the denominator. The final value is a common distractor.', targetSeconds: 40
      }, change, [Math.abs(final - initial) / final * 100, 100 - change, change / 10, change + 5], x => num(x) + '%');
    },
    function reversePercentage(rng, level) {
      const original = rng.int(12, 65) * 100;
      const percent = rng.pick(level === 'foundation' ? [10, 20, 25] : [12, 15, 18, 25, 30]);
      const discounted = rng.pick([true, false]);
      const factor = 1 + (discounted ? -percent : percent) / 100;
      const final = original * factor;
      return numericItem(rng, {
        topic: 'Reverse percentages',
        stimulus: passage('Equipment purchase', `The final price of a set of monitors was ${money(final)}. This was the price after a ${percent}% ${discounted ? 'discount' : 'increase'} from the original quoted price. No other charges applied.`),
        prompt: 'What was the original quoted price?',
        steps: [`The final price represents ${100 + (discounted ? -percent : percent)}% of the original price.`, `${money(final)} ÷ ${num(factor)} = ${money(original)}.`],
        tip: 'Work backwards by dividing by the multiplier. Adding back the same percentage does not undo a discount.', targetSeconds: 45
      }, original, [final * (1 + percent / 100), final * (1 - percent / 100), final + percent, final / (percent / 100)], money);
    },
    function weightedAverage(rng, level) {
      const countA = rng.int(2, 6) * 10, countB = rng.int(2, 5) * 10;
      const minutesA = rng.int(3, 7) * 2, minutesB = rng.int(8, 13) * 2;
      const total = countA + countB, weighted = (countA * minutesA + countB * minutesB) / total;
      return numericItem(rng, {
        topic: 'Weighted averages',
        stimulus: table('Average handling time by request type', ['Request type', 'Requests handled', 'Average time per request'], [['Routine', countA, minutesA + ' minutes'], ['Specialist', countB, minutesB + ' minutes']]),
        prompt: 'What was the average handling time across all requests, to two decimal places?',
        steps: [`Total handling time = (${countA} × ${minutesA}) + (${countB} × ${minutesB}) = ${num(countA * minutesA + countB * minutesB)} minutes.`, `Total requests = ${countA} + ${countB} = ${total}.`, `Average = ${num(countA * minutesA + countB * minutesB)} ÷ ${total} = ${weighted.toFixed(2)} minutes.`],
        tip: 'Weight each average by its group size. Simply averaging the two displayed averages only works when the group sizes are equal.', targetSeconds: 60
      }, weighted, [(minutesA + minutesB) / 2, (countA * minutesB + countB * minutesA) / total, minutesA, minutesB], x => Number(x).toFixed(2) + ' minutes');
    },
    function ratios(rng, level) {
      const ratios = level === 'foundation' ? [rng.int(2, 4), rng.int(5, 7)] : [rng.int(2, 4), rng.int(5, 7), rng.int(2, 5)];
      const unit = rng.int(5, 18) * 10;
      const names = ['Design', 'Development', 'Testing'].slice(0, ratios.length);
      const sum = ratios.reduce((a, b) => a + b, 0), total = sum * unit;
      const selected = rng.int(0, ratios.length - 1), value = ratios[selected] * unit;
      return numericItem(rng, {
        topic: 'Ratios and proportions',
        stimulus: passage('Project hours', `A project has ${num(total)} working hours to allocate. Hours are split between ${names.join(', ')} in the ratio ${ratios.join(' : ')}, respectively. All hours are allocated in that ratio.`),
        prompt: `How many hours should be allocated to ${names[selected]}?`,
        steps: [`Total ratio parts = ${ratios.join(' + ')} = ${sum}.`, `One part = ${total} ÷ ${sum} = ${unit} hours.`, `${names[selected]} receives ${ratios[selected]} × ${unit} = ${value} hours.`],
        tip: 'Add every ratio part before dividing the total. Check that the category order matches the ratio order.', targetSeconds: 40
      }, value, [total / ratios.length, total / ratios[selected], total - value, unit], x => num(x) + ' hours');
    },
    function workRates(rng, level) {
      const rateA = rng.int(3, 9) * 10, rateB = rng.int(2, 7) * 10;
      const hours = rng.pick([1.5, 2, 2.5, 3, 3.5]);
      const delay = level === 'stretch' ? 0.5 : 0;
      const total = rateA * hours + rateB * (hours - delay);
      return numericItem(rng, {
        topic: 'Work rates and time',
        stimulus: passage('Document scanning', `Scanner A processes ${rateA} pages per hour and scanner B processes ${rateB} pages per hour. Both operate at constant rates without faults. Scanner A operates for ${hours * 60} minutes. ${delay ? 'Scanner B starts 30 minutes after scanner A, and both stop together.' : 'Scanner B operates for the same duration as scanner A.'}`),
        prompt: 'How many pages do the two scanners process in total?',
        steps: [`${hours * 60} minutes ÷ 60 = ${hours} hours for A.`, `A processes ${rateA} × ${hours} = ${num(rateA * hours)} pages.`, `B operates for ${num(hours - delay)} hours and processes ${rateB} × ${num(hours - delay)} = ${num(rateB * (hours - delay))} pages.`, `Total = ${num(total)} pages.`],
        tip: 'Convert minutes to hours before using an hourly rate. If start times differ, calculate each machine separately.', targetSeconds: delay ? 60 : 45
      }, total, [(rateA + rateB) * hours, rateA * hours, rateB * hours, (rateA + rateB) * (hours - 0.5), (rateA + rateB) * hours * 60], x => num(x) + ' pages');
    },
    function currency(rng, level) {
      const euros = rng.int(10, 48) * 50;
      const rate = rng.pick([1.12, 1.16, 1.20, 1.24, 1.28]);
      const fee = level === 'foundation' ? 0 : rng.pick([8, 12, 15, 20]);
      const cost = euros / rate + fee;
      return numericItem(rng, {
        topic: 'Currency conversion',
        stimulus: passage('Supplier invoice', `An invoice is for €${num(euros)}. The stated exchange rate is £1 = €${rate.toFixed(2)}. ${fee ? `The payment provider adds a fixed fee of £${fee} after converting the invoice to pounds.` : 'There is no conversion fee.'} Use this rate only.`),
        prompt: 'What is the total payment in pounds, rounded to the nearest penny?',
        steps: [`Convert euros to pounds by dividing: €${num(euros)} ÷ ${rate.toFixed(2)} = £${(euros / rate).toFixed(4)}.`, ...(fee ? [`Add the £${fee} fee: £${(euros / rate).toFixed(4)} + £${fee}.`] : []), `Round only the final answer: ${money(cost)}.`],
        tip: 'Write the exchange rate with its units. Dividing by euros per pound leaves pounds. Add fees in the currency specified.', targetSeconds: 55
      }, cost, [euros * rate + fee, euros / rate, (euros + fee) / rate, euros - fee], money);
    },
    function multiStepBudget(rng, level) {
      const attendees = rng.int(12, 35), ticket = rng.int(4, 10) * 5;
      const room = rng.int(8, 18) * 10, materials = rng.int(2, 5), budget = attendees * (ticket + materials) + room + rng.int(5, 15) * 10;
      const discount = level === 'stretch' ? 10 : 0;
      const ticketTotal = attendees * ticket * (1 - discount / 100);
      const spend = ticketTotal + attendees * materials + room;
      const remaining = budget - spend;
      return numericItem(rng, {
        topic: 'Multi-step budgets',
        stimulus: table('Workshop plan', ['Item', 'Cost / quantity'], [['Budget', money(budget)], ['Attendees', attendees], ['Ticket per attendee', money(ticket)], ['Materials per attendee', money(materials)], ['Room hire, fixed', money(room)], ['Discount on tickets only', discount + '%']]),
        prompt: 'How much budget remains after paying for the workshop?',
        steps: [`Tickets: ${attendees} × ${money(ticket)}${discount ? ' × 0.90' : ''} = ${money(ticketTotal)}.`, `Materials: ${attendees} × ${money(materials)} = ${money(attendees * materials)}.`, `Total spend: ${money(ticketTotal)} + ${money(attendees * materials)} + ${money(room)} = ${money(spend)}.`, `Remaining: ${money(budget)} − ${money(spend)} = ${money(remaining)}.`],
        tip: 'Separate per-person charges from fixed costs. Apply a discount only to the items explicitly covered by it.', targetSeconds: 65
      }, remaining, [budget - attendees * ticket, budget - ticketTotal - room, spend, remaining + room], money);
    },
    function capacity(rng, level) {
      const staff = rng.int(3, 8), hours = rng.pick([4, 5, 6, 7]), breakMins = rng.pick([15, 30, 45]);
      const duration = rng.pick([12, 15, 20, 25]);
      const available = hours * 60 - breakMins;
      const perPerson = Math.floor(available / duration), answer = staff * perPerson;
      return numericItem(rng, {
        topic: 'Capacity and rounding',
        stimulus: passage('Appointment scheduling', `${staff} advisers each have a ${hours}-hour shift, including one ${breakMins}-minute break. Each appointment lasts ${duration} minutes and is handled by one adviser. Each adviser must finish each appointment within their own shift. Unused minutes cannot be transferred between advisers.`),
        prompt: 'What is the maximum total number of complete appointments that can be scheduled?',
        steps: [`Each adviser has (${hours} × 60) − ${breakMins} = ${available} working minutes.`, `${available} ÷ ${duration} = ${(available / duration).toFixed(2)}; round down to ${perPerson} complete appointments per adviser.`, `${staff} × ${perPerson} = ${answer} complete appointments.`],
        tip: 'When tasks must be completed by individuals, round each person’s capacity down before multiplying. A fraction of an appointment is not a complete appointment.', targetSeconds: 60
      }, answer, [Math.floor(staff * available / duration), Math.ceil(staff * available / duration), staff * Math.floor(hours * 60 / duration), staff * Math.ceil(available / duration), perPerson], x => num(x) + ' appointments');
    },
    function unitCost(rng, level) {
      const names = rng.shuffle(['Alder', 'Birch', 'Cedar', 'Elm']);
      const units = [rng.int(4, 8) * 20, rng.int(5, 9) * 20, rng.int(6, 10) * 20, rng.int(4, 10) * 20];
      const rates = rng.shuffle([0.18, 0.22, 0.25, 0.28]);
      const shipping = level === 'stretch' ? units.map(() => rng.pick([3, 6, 9])) : units.map(() => 0);
      let totalCosts = units.map((n, i) => n * rates[i] + shipping[i]);
      let per = totalCosts.map((cost, i) => cost / units[i]);
      const minimum = Math.min(...per);
      const winner = per.findIndex(value => Math.abs(value - minimum) < 1e-9);
      // A minimum can tie after delivery. Add one penny to a tied alternative's
      // actual displayed delivery cost so that exactly one supplier is cheapest.
      per.forEach((value, i) => { if (i !== winner && Math.abs(value - minimum) < 1e-9) shipping[i] += 0.01; });
      totalCosts = units.map((n, i) => n * rates[i] + shipping[i]);
      per = totalCosts.map((cost, i) => cost / units[i]);
      const steps = names.map((name, i) => `${name}: (${money(units[i] * rates[i])} + ${money(shipping[i])}) ÷ ${units[i]} = £${per[i].toFixed(4)} per label.`);
      steps.push(`${names[winner]} has the lowest cost per label.`);
      return item(rng, {
        topic: 'Comparing unit costs',
        stimulus: table('Label suppliers', ['Supplier', 'Labels per pack', 'Pack price', 'Delivery per pack'], names.map((name, i) => [name, units[i], money(units[i] * rates[i]), money(shipping[i])])),
        prompt: 'Including delivery, which supplier has the lowest cost per label?',
        steps, explanation: steps.join(' '), tip: 'Compare costs for one identical unit, including any required fixed charge. The cheapest pack is not necessarily the cheapest unit.', targetSeconds: 65
      }, names[winner], names.filter((_, i) => i !== winner));
    },
    function percentagePoints(rng, level) {
      const before = rng.pick([32, 40, 48, 50, 56, 60, 64]), increase = rng.pick([4, 6, 8, 10, 12]);
      const after = before + increase;
      return numericItem(rng, {
        topic: 'Percentages versus percentage points',
        stimulus: table('Survey response rate', ['Year', 'Proportion responding'], [['Year 1', before + '%'], ['Year 2', after + '%']]),
        prompt: 'By how many percentage points did the response rate increase?',
        steps: [`A percentage-point change is the difference between two percentages.`, `${after}% − ${before}% = ${increase} percentage points.`, `The relative percentage increase would instead be ${increase} ÷ ${before} × 100 = ${(increase / before * 100).toFixed(2)}%.`],
        tip: 'Read whether the question asks for a percent change or a percentage-point change. They use different calculations.', targetSeconds: 30
      }, increase, [increase / before * 100, increase / after * 100, 100 - after, before + after], x => num(x) + ' percentage points');
    },
    function barChart(rng, level) {
      const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
      const values = labels.map(() => rng.int(3, 12) * 10);
      const i = rng.int(0, 2), j = i + 2;
      const max = 140, height = 170, baseY = 215;
      const bars = values.map((v, k) => { const h = v / max * height; return `<rect x="${75 + k * 78}" y="${baseY - h}" width="42" height="${h}" rx="3" fill="#147d92"/><text x="${96 + k * 78}" y="${baseY - h - 8}" text-anchor="middle" fill="currentColor" font-size="14">${v}</text><text x="${96 + k * 78}" y="239" text-anchor="middle" fill="currentColor" font-size="14">${labels[k]}</text>`; }).join('');
      const svg = `<svg class="sa-chart" role="img" aria-label="Completed checks: ${labels.map((x, k) => x + ' ' + values[k]).join(', ')}" viewBox="0 0 480 265"><title>Completed checks during one week</title><text x="24" y="20" fill="currentColor" font-size="16">Completed checks (number)</text>${[0, 40, 80, 120].map(v => `<line x1="58" x2="460" y1="${baseY - v / max * height}" y2="${baseY - v / max * height}" stroke="#b8c5d5" stroke-width="1"/><text x="48" y="${baseY - v / max * height + 5}" text-anchor="end" fill="currentColor" font-size="12">${v}</text>`).join('')}${bars}</svg>`;
      const mean = level === 'stretch';
      const total = values.slice(i, j + 1).reduce((a, b) => a + b, 0);
      return numericItem(rng, {
        topic: 'Reading charts', stimulus: svg + note('The value above each bar gives the exact number of checks.'),
        prompt: mean ? `What was the average number of completed checks per day from ${labels[i]} to ${labels[j]}, inclusive?` : `How many checks were completed from ${labels[i]} to ${labels[j]}, inclusive?`,
        steps: [`Read the three relevant bars: ${values.slice(i, j + 1).join(', ')}.`, `Total = ${values.slice(i, j + 1).join(' + ')} = ${total}.`, ...(mean ? [`Divide by 3 days: ${total} ÷ 3 = ${(total / 3).toFixed(2)} checks per day (to two decimal places).`] : [])],
        tip: 'Check the axis units and whether the range includes both endpoints. A total and an average are different requests.', targetSeconds: mean ? 50 : 35
      }, mean ? total / 3 : total, mean ? [total, total / 2, total / 5, values[i]] : [values[i] + values[j], total / 3, total + values[(j + 1) % 5], values[j]], x => mean ? Number(x).toFixed(2) : num(x));
    },
    function unitConversion(rng, level) {
      const boxes = rng.int(12, 36), mass = rng.pick([125, 150, 180, 225, 250, 375]);
      const items = rng.pick([8, 10, 12, 16]);
      const packaging = level === 'stretch' ? rng.pick([80, 100, 120, 150]) : 0;
      const kg = boxes * (items * mass + packaging) / 1000;
      return numericItem(rng, {
        topic: 'Units and scales',
        stimulus: passage('Shipping weight', `A shipment contains ${boxes} boxes, each holding ${items} identical components. Each component weighs ${mass} grams. ${packaging ? `The empty packaging for each box weighs ${packaging} grams.` : 'Ignore packaging weight.'} Use 1 kilogram = 1,000 grams.`),
        prompt: 'What is the total shipment weight in kilograms?',
        steps: [`Components in one box: ${items} × ${mass} = ${num(items * mass)} g.`, ...(packaging ? [`Including the box: ${num(items * mass)} + ${packaging} = ${num(items * mass + packaging)} g.`] : []), `All boxes: ${boxes} × ${num(items * mass + packaging)} = ${num(boxes * (items * mass + packaging))} g.`, `Convert to kilograms: divide by 1,000 = ${num(kg)} kg.`],
        tip: 'Keep units beside each intermediate result. Convert grams to kilograms at the end to avoid repeated conversion errors.', targetSeconds: 50
      }, kg, [kg * 1000, kg / 1000, boxes * mass / 1000, boxes * items * mass / 1000, kg * 10], x => num(x) + ' kg');
    },
    function sequentialPercentages(rng, level) {
      const initial = rng.int(12, 35) * 100;
      const rise = rng.pick([10, 15, 20, 25]), fall = rng.pick([10, 15, 20, 25]);
      const interim = initial * (1 + rise / 100), final = interim * (1 - fall / 100);
      return numericItem(rng, {
        topic: 'Successive percentage changes',
        stimulus: passage('Forecast revisions', `A team initially forecast ${num(initial)} monthly orders. It increased this forecast by ${rise}%. A week later, it reduced the revised forecast by ${fall}%. There were no other revisions.`),
        prompt: 'What was the final forecast?',
        steps: [`First revision: ${num(initial)} × ${num(1 + rise / 100)} = ${num(interim)}.`, `Second revision: ${num(interim)} × ${num(1 - fall / 100)} = ${num(final)} orders.`],
        tip: 'Successive percentage changes use successive bases. Multiply the factors; do not simply subtract the percentages.', targetSeconds: 45
      }, final, [initial * (1 + (rise - fall) / 100), interim, initial * (1 - fall / 100), initial + rise - fall], x => num(x) + ' orders');
    },
    function tableComparison(rng, level) {
      const branches = ['A', 'B', 'C', 'D'];
      const employees = branches.map(() => rng.int(4, 12));
      const productivity = rng.shuffle([rng.int(8, 12), rng.int(14, 18), rng.int(20, 24), rng.int(26, 30)]);
      const requests = employees.map((n, i) => n * productivity[i]);
      const largest = productivity.indexOf(Math.max(...productivity));
      const steps = branches.map((branch, i) => `Branch ${branch}: ${requests[i]} ÷ ${employees[i]} = ${productivity[i]} requests per employee.`);
      steps.push(`Branch ${branches[largest]} has the highest requests-per-employee figure.`);
      return item(rng, {
        topic: 'Comparing data fairly',
        stimulus: table('Requests completed in one week', ['Branch', 'Employees', 'Completed requests'], branches.map((b, i) => [b, employees[i], requests[i]])),
        prompt: 'Which branch completed the most requests per employee?', steps, explanation: steps.join(' '),
        tip: 'The largest total may come from the largest team. Divide by team size when the question asks for output per employee.', targetSeconds: 55
      }, 'Branch ' + branches[largest], branches.filter((_, i) => i !== largest).map(b => 'Branch ' + b));
    },
    function missingTotal(rng, level) {
      const total = rng.int(12, 40) * 20;
      const fraction = rng.pick([20, 25, 40, 50, 60]);
      const part = total * fraction / 100;
      return numericItem(rng, {
        topic: 'Finding the whole',
        stimulus: passage('Device rollout', `The IT team has configured ${part} laptops. These represent ${fraction}% of all laptops scheduled for this rollout. Every scheduled laptop is included in the percentage calculation.`),
        prompt: 'How many laptops are scheduled for the entire rollout?',
        steps: [`${part} laptops correspond to ${fraction}% of the whole.`, `Whole = ${part} ÷ (${fraction} ÷ 100) = ${total} laptops.`],
        tip: 'When the given number is only a percentage of the total, divide by that percentage as a decimal to recover the whole.', targetSeconds: 35
      }, total, [part * fraction / 100, part * (1 + fraction / 100), total - part, part / fraction], x => num(x) + ' laptops');
    }
  ];
  generators.numerical = (rng, index, level, variant) => numericTemplates[Math.abs(index) % numericTemplates.length](rng, level);

  // Every passage and question below is original. All conclusions must be drawn
  // from the supplied passage; outside workplace knowledge is unnecessary.
  // Question tuple: [topic, question, correct, distractors, explanation, tip].
  const V = (topic, question, correct, wrong, explanation, tip) => [topic, question, correct, wrong, explanation, tip];
  const verbalPassages = [
    {
      title: 'A service-desk pilot',
      text: 'During a six-week pilot, the service desk sent password-reset requests to a specialist queue. All other requests stayed in the general queue. The median waiting time for password resets fell from 18 minutes to 11 minutes. The number of staff assigned to the desk did not change, but the pilot coincided with a quieter period for new starters. The manager has recommended another trial during the autumn intake before deciding whether to make the specialist queue permanent. No customer-satisfaction data were collected.',
      q: [
        V('Evidence and assumptions', 'Statement: Customers were more satisfied during the pilot.', 'Cannot say', ['True', 'False'], 'No customer-satisfaction data were collected. A shorter waiting time alone does not establish what customers thought.', 'Separate a measured outcome from an assumed consequence.'),
        V('Supported inferences', 'Which conclusion is best supported?', 'The observed improvement needs to be checked during a busier period.', ['The specialist queue definitely caused the whole improvement.', 'The general queue became slower.', 'The desk needs more staff before any further trial.'], 'The manager recommends an autumn trial, and the quieter intake is a possible alternative explanation for the result.', 'Choose the narrowest conclusion supported by the actual evidence.'),
        V('Summarising a passage', 'Which is the best summary?', 'Waiting times fell in a limited pilot, but further testing is planned before a permanent change.', ['A permanent specialist queue has been approved after customers praised it.', 'Extra staff reduced all service-desk waiting times.', 'The pilot proved that new starters cause password failures.'], 'This preserves both the observed result and the caution about making the arrangement permanent.', 'A good summary includes the main finding and any important qualification.'),
        V('Vocabulary in context', 'In this passage, what does “coincided with” mean?', 'Happened at the same time as', ['Was proven to be caused by', 'Took place after', 'Prevented'], 'The pilot and the quieter period occurred together; the wording does not establish causation.', 'Read the phrase within its sentence rather than choosing a familiar but stronger meaning.'),
        V('Following written instructions', 'Complete the instruction: Keep non-password requests in the ___ queue during the pilot.', 'general', ['specialist', 'autumn', 'customer-satisfaction'], 'The first two sentences assign only password resets to the specialist queue.', 'Identify the exception first, then apply the default rule to the remaining cases.')
      ]
    },
    {
      title: 'Booking a test bench',
      text: 'Engineering teams may reserve the shared test bench for up to two hours at a time. Bookings made more than five working days ahead are provisional and must be confirmed by noon on the working day before use. An unconfirmed provisional booking is released automatically. A team that needs a longer session must ask the laboratory coordinator before booking. Safety checks are carried out at the beginning of every session, including sessions run by experienced users. The booking system records reservations, not actual attendance.',
      q: [
        V('Evidence and assumptions', 'Statement: Experienced users must complete the safety checks at the start of their sessions.', 'True', ['False', 'Cannot say'], 'Safety checks apply at the beginning of every session, explicitly including sessions run by experienced users.', 'An inclusive phrase can establish that a rule applies even to a group you might assume is exempt.'),
        V('Supported inferences', 'Which conclusion follows?', 'A reservation record alone cannot establish that a team attended.', ['Every booking must be reconfirmed.', 'The coordinator can approve bookings without safety checks.', 'A three-hour booking is never permitted.'], 'The final sentence distinguishes reservations from actual attendance.', 'Do not treat a record of an intention as evidence that the event occurred.'),
        V('Summarising a passage', 'Which summary best captures the policy?', 'Reservations have duration and confirmation rules, while safety checks apply to every session.', ['Only new users need confirmation and safety checks.', 'The laboratory automatically approves every long session.', 'Attendance is monitored through the reservation system.'], 'The summary includes the main booking conditions and the universal safety requirement.', 'Keep rules that apply to all users distinct from rules that apply only to certain bookings.'),
        V('Vocabulary in context', 'What does “provisional” mean here?', 'Not yet finally confirmed', ['Cancelled permanently', 'Reserved for experienced users', 'Guaranteed regardless of confirmation'], 'The booking remains conditional until it is confirmed by the stated deadline.', 'Use the surrounding process to work out an unfamiliar word.'),
        V('Following written instructions', 'Complete the instruction: Confirm a provisional booking by ___ on the working day before use.', 'noon', ['the end of the session', 'midnight', 'the beginning of the following week'], 'The confirmation deadline is noon on the preceding working day.', 'Underline the exact deadline; do not replace it with a more familiar one.')
      ]
    },
    {
      title: 'Apprentice rotations',
      text: 'The apprenticeship team plans three rotations: operations, customer support and data services. Every apprentice will complete operations first. Customer support must be completed before data services, unless an apprentice has already passed the internal customer-support assessment. Passing that assessment removes the ordering requirement; it does not remove the customer-support rotation itself. Rotation lengths may vary according to the projects available. The published timetable is a draft and will be reviewed with line managers next month.',
      q: [
        V('Evidence and assumptions', 'Statement: Passing the assessment can alter the rotation order without removing the customer-support rotation.', 'True', ['False', 'Cannot say'], 'The assessment pass removes the ordering requirement but explicitly does not remove the rotation itself.', 'Watch for a sentence that limits the scope of an exception.'),
        V('Supported inferences', 'Which must be true under the plan?', 'An apprentice without the assessment pass completes customer support before data services.', ['All three rotations have equal lengths.', 'Some apprentices start in data services.', 'The published timetable is final.'], 'The exception only applies to apprentices who have passed the assessment.', 'Translate the rule and its exception separately before checking options.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'All apprentices take three rotations, with an ordering exception for some, and the timetable remains under review.', ['Assessment passes remove one rotation from the programme.', 'All apprentices can choose any sequence of rotations.', 'Line managers have confirmed equal rotation lengths.'], 'This includes the common programme, the limited exception and the provisional timetable.', 'Avoid summaries that turn a conditional arrangement into an unconditional promise.'),
        V('Vocabulary in context', 'What does “draft” indicate about the timetable?', 'It may still be revised.', ['It has no connection to the programme.', 'It has already been cancelled.', 'It cannot be changed by managers.'], 'The timetable will be reviewed next month, so it is not final.', 'Connect the word to the next sentence, which often explains its meaning.'),
        V('Following written instructions', 'Complete the instruction: Begin every apprentice’s rotation schedule with ___.', 'operations', ['data services', 'customer support', 'whichever team has a vacancy'], 'The passage says every apprentice completes operations first.', 'Locate unconditional words such as “every” before considering exceptions elsewhere.')
      ]
    },
    {
      title: 'A community workshop trial',
      text: 'A community learning team ran four weekend workshops at a central venue and four at neighbourhood venues. Attendance was higher at the neighbourhood workshops. However, the neighbourhood sessions offered beginner topics, while the central sessions covered advanced topics. Participants could choose any session and were not randomly allocated. Feedback forms were completed by fewer than half of those attending. The team plans to repeat the same beginner topic at both types of venue before drawing conclusions about location.',
      q: [
        V('Evidence and assumptions', 'Statement: Most workshop attendees preferred the neighbourhood venues to the central venue.', 'Cannot say', ['True', 'False'], 'Higher attendance does not establish a majority preference, and the passage gives no results from the incomplete feedback forms.', 'Do not turn attendance counts into unstated preferences.'),
        V('Supported inferences', 'What is the strongest reason for repeating the same topic at both venues?', 'It helps separate the effect of topic from the effect of location.', ['It guarantees identical attendance.', 'It removes the need to record attendance.', 'It proves feedback forms were inaccurate.'], 'Using the same topic reduces one important difference between the original workshop groups.', 'Choose an explanation tied to the design of the comparison.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'Attendance differed, but different topics and incomplete feedback limit the conclusions.', ['Neighbourhood venues were proven to be better for all workshops.', 'Advanced topics were unpopular with every participant.', 'Feedback from all attendees determined the next venue.'], 'The passage reports an observation while explaining why it is not yet a conclusive location comparison.', 'Include limitations when they are central to the passage.'),
        V('Vocabulary in context', 'What does “randomly allocated” mean here?', 'Assigned by chance', ['Allowed to choose a preferred session', 'Assigned according to skill level', 'Invited after completing feedback'], 'Random allocation means assignment by chance; participants instead chose their sessions.', 'Reject an option that describes what actually happened when the phrase describes what did not happen.'),
        V('Following written instructions', 'Complete the plan: For the next comparison, use the ___ at both types of venue.', 'same beginner topic', ['highest previous attendance', 'same completed feedback forms', 'advanced topic only at the central venue'], 'The final sentence states that the same beginner topic will be repeated at both venue types.', 'For a procedure question, retrieve the planned action rather than a general lesson.')
      ]
    },
    {
      title: 'Changing protective packaging',
      text: 'A warehouse replaced foam inserts with folded card in one product line for a month. The card cost less per parcel and took slightly longer to assemble. Damage reports were unchanged, but the number of parcels shipped was lower than in the previous month. The trial excluded fragile products. Before extending the change, the manager wants damage rates calculated per thousand parcels and a separate trial for fragile products. The company has not yet compared the environmental impact of producing the two materials.',
      q: [
        V('Evidence and assumptions', 'Statement: Producing the card has a lower environmental impact than producing the foam.', 'Cannot say', ['True', 'False'], 'The passage says the environmental impacts have not yet been compared, so it does not establish which is lower.', 'Do not use general knowledge about materials in place of the supplied evidence.'),
        V('Supported inferences', 'Why does the manager want damage rates per thousand parcels?', 'Equal report counts can represent different rates when shipment volumes differ.', ['Every damaged parcel generated exactly one complaint.', 'The card caused all the reported damage.', 'Fragile products made up most of the trial.'], 'The number of damage reports stayed the same while total parcels fell, so a common denominator is needed.', 'Counts and rates answer different questions; look for changed group sizes.'),
        V('Summarising a passage', 'Which is the best summary?', 'The card trial reduced material cost, but wider use needs further checks on damage and fragile products.', ['Card was cheaper, faster and proven suitable for every product.', 'Unchanged report counts prove identical protection.', 'Environmental testing has approved a complete switch.'], 'This reflects the benefit observed and the specific outstanding checks.', 'A summary should not invent a benefit that contradicts the passage.'),
        V('Vocabulary in context', 'What does “extending the change” mean?', 'Applying it to more products or operations', ['Making the card physically longer', 'Ending the trial immediately', 'Restoring foam in every parcel'], 'The next clause discusses wider use and a trial for another category of product.', 'Choose the meaning that fits the whole operational context.'),
        V('Following written instructions', 'Complete the reporting instruction: Express damage reports per ___ parcels.', 'thousand', ['hundred', 'month regardless of volume', 'fragile product only'], 'The manager specifically requests rates per thousand parcels.', 'Copy the denominator exactly; a different scale changes the reported figure.')
      ]
    },
    {
      title: 'An accessibility review',
      text: 'A digital team reviewed the five most visited pages of an internal website. It found missing labels on several form fields and insufficient contrast in some status messages. The team corrected these issues and asked staff using assistive technology to try the revised pages. That follow-up is still in progress. The review did not examine every page or test every type of assistive technology. The team will use the findings to prioritise the next set of pages, rather than declaring the whole website fully accessible.',
      q: [
        V('Evidence and assumptions', 'Statement: The review covered fewer than all the website pages.', 'True', ['False', 'Cannot say'], 'The passage explicitly says the review did not examine every page.', 'An explicit limit on coverage supports a statement about incomplete coverage.'),
        V('Supported inferences', 'Which conclusion is supported?', 'Correcting the identified issues does not establish that the whole website is fully accessible.', ['The follow-up testing has found no problems.', 'Assistive technology cannot be used on the website.', 'Less-visited pages have the same problems.'], 'The review was limited in page coverage and technology coverage, and follow-up remains underway.', 'Do not generalise a limited sample to an entire system.'),
        V('Summarising a passage', 'Which summary fits best?', 'The team fixed issues on a limited set of pages and is using follow-up work to guide further review.', ['A complete audit has certified the whole website.', 'Staff feedback caused the team to abandon accessibility work.', 'Only status-message colours matter to website access.'], 'The summary follows the sequence and preserves the review’s limited scope.', 'Keep the distinction between a completed fix and an incomplete overall review.'),
        V('Vocabulary in context', 'What does “prioritise” mean here?', 'Decide which pages should be examined first', ['Remove every unreviewed page', 'Declare all pages equally accessible', 'Stop collecting feedback'], 'The findings will guide the order of the next reviews.', 'Use the purpose of the action to distinguish similar-sounding choices.'),
        V('Following written instructions', 'Complete the progress report: Follow-up testing of the revised pages is ___.', 'still in progress', ['complete for every technology', 'cancelled', 'unnecessary after corrections'], 'The passage explicitly states that the follow-up is still in progress.', 'Separate current status from the intended eventual outcome.')
      ]
    },
    {
      title: 'Support priority rules',
      text: 'Requests are marked urgent when a customer cannot use a paid service and no temporary workaround is available. Requests about a minor display problem are normally standard priority. A display problem can still be urgent if it prevents use of the service and there is no workaround. Staff must record the reason when assigning urgent priority. The priority label determines the order in which requests are reviewed; it does not guarantee a resolution time. Customers should receive the usual acknowledgement regardless of priority.',
      q: [
        V('Evidence and assumptions', 'Statement: A display problem can qualify as urgent if it prevents service use and has no workaround.', 'True', ['False', 'Cannot say'], 'The passage explicitly gives these conditions as an exception to normal standard priority for display problems.', '“Normally” is not the same as “always”. Look for a stated exception.'),
        V('Supported inferences', 'Which action follows the rules?', 'Record a reason when marking a request urgent.', ['Promise every urgent customer a fixed resolution time.', 'Omit acknowledgements for standard-priority requests.', 'Treat any paid customer’s question as urgent.'], 'The reason must be recorded, while timing is not guaranteed and all requests get acknowledgements.', 'A status label does not imply promises that the passage explicitly excludes.'),
        V('Summarising a passage', 'Which is the best summary?', 'Urgency depends on loss of service without a workaround and affects review order, with reasons recorded.', ['Urgent requests are guaranteed immediate resolution.', 'Display problems are all standard priority without exception.', 'Acknowledgements are sent only after an urgent review.'], 'This includes the defining criteria and the actual effect of the label.', 'A good summary captures both the rule and what the rule controls.'),
        V('Vocabulary in context', 'What is a “temporary workaround” in this context?', 'An interim way to use the service despite the problem', ['A permanent cancellation of the service', 'An explanation of why a customer paid', 'A guarantee that the problem will disappear'], 'A workaround permits use while the underlying problem remains.', 'Match the meaning to the decision criterion in the sentence.'),
        V('Following written instructions', 'Complete the instruction: Send the usual acknowledgement ___ the request’s priority.', 'regardless of', ['only after raising', 'instead of recording', 'only for the highest'], 'The final sentence says acknowledgements apply regardless of priority.', 'Words indicating universal application often make the required action unambiguous.')
      ]
    },
    {
      title: 'Interpreting a staff survey',
      text: 'An optional staff survey asked employees whether they would prefer more training to take place online. Of the 250 respondents, 68% said yes. The organisation employs 900 people. The survey did not record respondents’ job roles or work locations. The learning team described the result as evidence of interest among respondents, not a precise estimate for the entire workforce. Before changing the training mix, it will hold discussions with teams whose work requires regular use of specialist on-site equipment.',
      q: [
        V('Evidence and assumptions', 'Statement: Employees working away from head office were more likely to respond to the survey.', 'Cannot say', ['True', 'False'], 'The survey did not record respondents’ work locations, and no response rates by location are supplied.', 'A claim comparing groups needs evidence about those groups, not just an overall response figure.'),
        V('Supported inferences', 'Which conclusion is justified?', 'The survey suggests interest in online training among those who responded.', ['Exactly 68% of the whole workforce prefer online training.', 'On-site staff oppose online training.', 'Every job can be trained equally well online.'], 'This is the cautious interpretation explicitly given by the learning team.', 'A volunteer sample does not automatically represent all employees.'),
        V('Summarising a passage', 'Which summary is best?', 'An optional survey suggests respondent interest, and further team discussions will inform any training changes.', ['A representative survey has settled the training policy.', 'Specialist equipment will be removed because most staff dislike it.', 'Every employee was consulted and agreed to online training.'], 'The passage limits the survey’s reach and describes further consultation before a change.', 'Preserve both who was measured and what action remains undecided.'),
        V('Vocabulary in context', 'What does “precise estimate” mean here?', 'A closely specified approximation', ['A guaranteed count of every employee’s view', 'A rule about training attendance', 'An informal invitation to a meeting'], 'An estimate is an approximation; “precise” refers to how closely it is specified.', 'Avoid options that turn an estimate into certainty.'),
        V('Following written instructions', 'Complete the plan: Before changing the training mix, consult teams using ___.', 'specialist on-site equipment', ['only home computers', 'the survey’s unpublished location data', 'no training materials'], 'The final sentence identifies the teams for further discussions.', 'Retrieve the stated next step rather than inferring a policy from the headline percentage.')
      ]
    },
    {
      title: 'Evaluating a coding workshop',
      text: 'Twenty apprentices completed a debugging workshop and then attempted a new set of coding exercises. Their average score was higher than on a set attempted the previous week. The two sets covered similar topics, but their difficulty had not been checked against each other. The apprentices also had a week of ordinary project experience between the two attempts. The trainer regards the result as encouraging, while recognising that it does not isolate the effect of the workshop. The next evaluation will use exercises matched for difficulty.',
      q: [
        V('Evidence and assumptions', 'Statement: Every apprentice achieved a higher individual score after the workshop.', 'Cannot say', ['True', 'False'], 'The average score rose, but the passage gives no individual results. Some, all or only a subset of apprentices could have improved.', 'A change in an average does not tell you the direction of every individual change.'),
        V('Supported inferences', 'Why is the trainer cautious?', 'Exercise difficulty and project experience could also help explain the higher score.', ['No apprentice improved their score.', 'The workshop was unrelated to debugging.', 'The trainer has proved that workshops do not help.'], 'Both unmatched difficulty and intervening experience limit attribution of the improvement to the workshop alone.', 'Identify alternative explanations before selecting a causal claim.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'Scores improved after a workshop, but a better-matched comparison is needed to evaluate its effect.', ['The workshop was proven to be the sole cause of the gain.', 'Identical exercises showed no improvement.', 'Project experience was excluded from the evaluation.'], 'The result is encouraging but the design does not isolate the workshop’s contribution.', 'Match the author’s level of confidence rather than exaggerating the result.'),
        V('Vocabulary in context', 'What does “isolate the effect” mean here?', 'Separate the workshop’s contribution from other influences', ['Prevent apprentices from discussing their work', 'Replace the workshop with easier questions', 'Measure only the lowest score'], 'The trainer wants to distinguish the workshop’s impact from other differences between attempts.', 'Technical phrases often describe the comparison being made, not a physical action.'),
        V('Following written instructions', 'Complete the next evaluation plan: Use exercise sets matched for ___.', 'difficulty', ['the number of people who answered yes', 'the date of the original workshop only', 'participants’ preferred programming language only'], 'The final sentence explicitly specifies difficulty matching.', 'Read the planned method exactly; do not add an unstated requirement.')
      ]
    },
    {
      title: 'Monitoring office energy',
      text: 'A facilities team installed motion sensors on the lights in two meeting rooms. Electricity used by the lighting circuits fell during the first month. Both rooms also hosted fewer meetings that month than in the previous month. The meters measured lighting only, not heating, ventilation or equipment. The team will compare energy use with occupied hours over a longer period before recommending sensors for other rooms. The installation cost has been recorded, but maintenance costs have not yet been estimated.',
      q: [
        V('Evidence and assumptions', 'Statement: The meters did not measure heating or ventilation energy.', 'True', ['False', 'Cannot say'], 'The passage says the meters measured lighting only and specifically excluded heating and ventilation.', 'Check the measurement boundary before accepting a claim about a whole system.'),
        V('Supported inferences', 'Which conclusion follows?', 'The first month’s lower lighting consumption may reflect both sensors and lower room use.', ['The sensors have already paid for themselves.', 'Heating use increased in both rooms.', 'Maintenance will cost nothing.'], 'Room use also fell, so the effect of the sensors cannot be separated from occupancy using the raw total alone.', 'Look for an operational change occurring at the same time as the intervention.'),
        V('Summarising a passage', 'Which summary is best?', 'Lighting use fell in an initial trial, but occupancy and longer-term costs still need analysis.', ['The trial measured all room energy and confirmed a full financial return.', 'Sensors were rejected because meetings became less frequent.', 'Maintenance costs exceeded installation costs.'], 'This captures the finding and the key unknowns described.', 'A summary should retain the difference between recorded costs and unestimated costs.'),
        V('Vocabulary in context', 'What does “occupied hours” mean here?', 'Hours during which the rooms were in use', ['Hours when the building was locked', 'Hours spent installing the meters', 'Hours in the team’s normal shift regardless of room use'], 'Occupancy refers to use of the rooms, the comparison needed alongside energy readings.', 'Use the measurement’s purpose to choose the relevant meaning.'),
        V('Following written instructions', 'Complete the comparison: Relate lighting energy use to ___.', 'occupied hours', ['total staff salaries', 'unmeasured heating costs', 'the number of lights alone'], 'The team plans to compare use with occupied hours over a longer period.', 'Distinguish the specified comparison measure from other potentially relevant data.')
      ]
    },
    {
      title: 'Reviewing a supplier',
      text: 'Procurement compares suppliers using delivered cost, delivery reliability and the proportion of orders needing correction. The lowest quoted item price is not automatically the lowest delivered cost because delivery charges vary. A supplier that fails the minimum reliability requirement is not shortlisted, even if its delivered cost is lowest. The current review covers standard stock only. Specialist equipment purchases use a separate process because support arrangements differ. No decision on the next contract has been made.',
      q: [
        V('Evidence and assumptions', 'Statement: The cheapest delivered-cost supplier is always shortlisted.', 'False', ['True', 'Cannot say'], 'A supplier failing the reliability minimum is excluded even if its delivered cost is lowest.', 'A minimum requirement can override a favourable score on another measure.'),
        V('Supported inferences', 'Which conclusion is supported?', 'Item prices alone are insufficient to compare delivered costs.', ['The next contract has been awarded.', 'Specialist suppliers are always less reliable.', 'Correction rates are ignored if prices are low.'], 'The passage states that varying delivery charges can change the overall cost comparison.', 'Identify omitted costs before treating a quoted price as a total.'),
        V('Summarising a passage', 'Which is the best summary?', 'Standard-stock suppliers are assessed on several measures with a reliability threshold, and the decision is pending.', ['The next supplier will be selected solely on its quoted price.', 'One identical process governs every purchase.', 'All specialist suppliers have failed the current review.'], 'This preserves the multi-factor process, threshold, scope and undecided outcome.', 'Do not extend a procedure beyond the stated category of purchases.'),
        V('Vocabulary in context', 'What does “shortlisted” mean here?', 'Kept under consideration for the contract', ['Automatically awarded the contract', 'Removed from consideration permanently', 'Given the lowest published price'], 'A shortlist is an intermediate selection, not the final contract award.', 'Distinguish a selection stage from a final decision.'),
        V('Following written instructions', 'Complete the instruction: Use the separate process when buying ___.', 'specialist equipment', ['standard stock', 'items with delivery charges', 'any item from a reliable supplier'], 'Specialist equipment purchases explicitly use a separate process.', 'Look for the named category rather than guessing based on price or supplier quality.')
      ]
    },
    {
      title: 'Delivery hub routes',
      text: 'A delivery hub is testing an earlier departure time on Route A. Route B keeps its usual schedule. Both routes reached more customers before noon during the trial week, which had less road congestion than the previous week. Route A serves mainly offices and Route B mainly residential addresses. The operations lead wants to compare each route with its own earlier performance over several weeks. Customer availability and parcel volume will also be recorded. The trial has not changed the promised delivery windows.',
      q: [
        V('Evidence and assumptions', 'Statement: Route A carried more parcels than Route B during the trial week.', 'Cannot say', ['True', 'False'], 'The passage does not give parcel volumes for either route; it says those volumes will be recorded in the longer comparison.', 'Do not infer load size from departure times or the type of address served.'),
        V('Supported inferences', 'Which conclusion is best supported?', 'Lower congestion could help explain why both routes improved.', ['Earlier departure definitely caused all improvement on both routes.', 'Residential customers are always available before noon.', 'The delivery windows became shorter.'], 'Both routes improved while congestion fell, including the route with no departure-time change.', 'A change in an untreated comparison group can reveal a shared influence.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'An earlier-departure trial needs longer, route-specific comparisons because other conditions also changed.', ['Both routes changed departure times and proved the new schedule superior.', 'All customer delivery promises were revised.', 'Route B is a perfect comparison because both routes serve identical customers.'], 'This reflects the trial, the shared congestion change and the differences between routes.', 'Check whether comparison groups actually have the same characteristics.'),
        V('Vocabulary in context', 'What does “congestion” refer to here?', 'Heavy road traffic that slows movement', ['The number of available drivers', 'The weight of individual parcels', 'The length of customer names'], 'The passage concerns road conditions affecting delivery times.', 'Choose the meaning that connects naturally to the surrounding activity.'),
        V('Following written instructions', 'Complete the monitoring plan: Record customer availability and ___.', 'parcel volume', ['new promised windows', 'office rent', 'the value of every customer’s home'], 'The final monitoring requirement is parcel volume.', 'Select the measure expressly required, not one that might merely be interesting.')
      ]
    },
    {
      title: 'Updating a knowledge base',
      text: 'Knowledge-base articles now display a review date and an owner. An article becomes due for review after six months, or sooner if the underlying process changes. Being due for review does not automatically mean that an article is incorrect. Owners must check the content and either update it or confirm that it remains accurate. Articles with no available owner are sent to the central support team for reassignment. The new policy applies to internal guidance; public help pages have a different approval route.',
      q: [
        V('Evidence and assumptions', 'Statement: A process change can make an article due for review before it is six months old.', 'True', ['False', 'Cannot say'], 'The passage gives six months as the normal interval and a process change as a possible earlier trigger.', 'When a rule gives alternative triggers, either trigger can create the requirement.'),
        V('Supported inferences', 'Which follows from the policy?', 'A process change can trigger review before six months have passed.', ['Owners must rewrite every article after six months.', 'Unowned articles should be deleted immediately.', 'Public pages follow the same approval route.'], 'The policy gives six months as one trigger and a process change as an earlier trigger.', 'When there are alternative triggers, either can require action.'),
        V('Summarising a passage', 'Which summary best represents the policy?', 'Internal articles have review triggers and accountable owners, with reassignment when an owner is unavailable.', ['All old articles are automatically deleted.', 'The central support team writes every public page.', 'Review dates prove that all guidance is correct.'], 'This captures the scope, review mechanism and ownership arrangements.', 'A review system supports accuracy but does not itself prove every item accurate.'),
        V('Vocabulary in context', 'What does “reassignment” mean?', 'Giving responsibility to a different owner', ['Removing the review date', 'Publishing the article externally', 'Changing all guidance to a new topic'], 'The central team arranges new ownership when the existing owner is unavailable.', 'Link the word to the problem the process is meant to solve.'),
        V('Following written instructions', 'Complete the instruction: If the content remains accurate, the owner should ___ this.', 'confirm', ['conceal', 'contradict', 'delete'], 'Owners may update an article or confirm that it remains accurate.', 'Use the action that satisfies the stated review requirement without inventing changes.')
      ]
    },
    {
      title: 'Testing a new form',
      text: 'A product team asked volunteers to complete a redesigned application form using fictional details. Most finished without assistance, but several missed the optional contact-preference field. The team recorded completion time and where participants requested help. It did not collect real applicant information or measure whether submitted applications were later successful. Before release, the team will revise the field label and test the form with a broader group, including people who use keyboard navigation.',
      q: [
        V('Evidence and assumptions', 'Statement: Applicants using the new form are more likely to succeed than applicants using the previous form.', 'Cannot say', ['True', 'False'], 'The test did not measure later application outcomes and used fictional details, so no success-rate comparison is supplied.', 'Usability and eventual selection success are different outcomes.'),
        V('Supported inferences', 'Which conclusion is supported?', 'The label for the optional field may need to be clearer.', ['Every participant needed assistance.', 'The optional field must become compulsory.', 'Keyboard navigation was proven impossible.'], 'Several volunteers missed the optional field, and revising its label is the team’s next action.', 'A reported difficulty supports a focused improvement, not an unrelated redesign.'),
        V('Summarising a passage', 'Which summary fits best?', 'A volunteer usability test found a field that needs clarification, with wider testing planned before release.', ['The form has been proven successful for all users and released.', 'Real applicant records were used to predict hiring decisions.', 'The whole form failed because one field was optional.'], 'The passage describes a limited test, a specific finding and further work.', 'Do not replace “most” with “all” or a planned release with a completed one.'),
        V('Vocabulary in context', 'What does “fictional details” mean here?', 'Invented information used for the test', ['Information copied from real applicants without permission', 'Unchanged official application records', 'Data that participants could not see'], 'The test deliberately used invented rather than real applicant information.', 'Use contrasting phrases elsewhere in the passage to confirm a word’s meaning.'),
        V('Following written instructions', 'Complete the plan: Include people who use ___ in the broader test.', 'keyboard navigation', ['only the same volunteers', 'successful application results', 'real confidential applicant data'], 'The last sentence specifically identifies keyboard-navigation users.', 'Select the named user group rather than adding assumptions about their results.')
      ]
    },
    {
      title: 'Changing the weekly meeting',
      text: 'A team shortened its weekly meeting from an hour to half an hour and moved routine updates into a shared document. The remaining meeting time is reserved for decisions and unresolved questions. Members should add updates by the previous afternoon so colleagues can read them in advance. Urgent issues should still be raised directly when they arise, rather than waiting for either the document deadline or the meeting. The arrangement will be reviewed after eight weeks using feedback and the number of decisions deferred.',
      q: [
        V('Evidence and assumptions', 'Statement: Urgent issues should wait until the weekly meeting.', 'False', ['True', 'Cannot say'], 'The passage explicitly directs members to raise urgent issues when they arise.', 'Check whether an instruction has a special rule for urgent cases.'),
        V('Supported inferences', 'Which action is consistent with the new arrangement?', 'Put routine updates in the document before the deadline.', ['Use the entire meeting for reading routine updates aloud.', 'Leave unresolved questions out of the meeting.', 'Delay urgent decisions until the eight-week review.'], 'The document handles routine updates, freeing the meeting for decisions and questions.', 'Match each type of information to its assigned channel.'),
        V('Summarising a passage', 'Which is the best summary?', 'Routine updates move to a document, while a shorter meeting focuses on decisions and urgent issues are raised directly.', ['Meetings are cancelled and every issue must be written down first.', 'All questions must wait eight weeks for review.', 'The team will stop sharing routine information.'], 'This includes the three distinct handling routes and the purpose of the shorter meeting.', 'Preserve distinctions between routine, unresolved and urgent matters.'),
        V('Vocabulary in context', 'What does “deferred” mean here?', 'Postponed until later', ['Completed ahead of schedule', 'Rejected as impossible', 'Taken without discussion'], 'The review will count decisions that were put off.', 'Choose the meaning in the specific sentence rather than a broader impression of progress.'),
        V('Following written instructions', 'Complete the deadline: Add routine updates by ___ before the meeting.', 'the previous afternoon', ['the following afternoon', 'eight weeks', 'the final minute'], 'The document deadline is the previous afternoon.', 'Note both the time of day and whether it falls before or after the event.')
      ]
    },
    {
      title: 'The apprentice buddy scheme',
      text: 'New apprentices are offered a buddy from another team for their first three months. Participation is voluntary for both people. A buddy can explain informal routines and point to useful contacts but is not responsible for assessing performance. Questions about workload, formal targets or absence should go to the apprentice’s line manager. The scheme coordinator checks after two weeks whether the pairing is useful and can arrange a different buddy if either person requests it. No explanation for requesting a change is required.',
      q: [
        V('Evidence and assumptions', 'Statement: Either participant may request a new buddy pairing without explaining why.', 'True', ['False', 'Cannot say'], 'The coordinator can change the pairing at either person’s request, and no explanation is required.', 'Pay attention to exactly who is covered by a permission.'),
        V('Supported inferences', 'Which conclusion follows?', 'Either person can request a different pairing without giving a reason.', ['Every apprentice must participate.', 'A buddy approves all absence.', 'Changes can be requested only after three months.'], 'The last two sentences give both participants the option and remove the need for an explanation.', 'Pay attention to who is covered by words such as “either”.'),
        V('Summarising a passage', 'Which is the best summary?', 'A voluntary buddy offers informal support, while formal matters stay with the line manager and pairings can change.', ['Buddies replace line managers during the first three months.', 'The scheme is compulsory and pairings are fixed.', 'The coordinator assesses each apprentice’s formal targets.'], 'This keeps informal support separate from management and states the voluntary, flexible nature of the scheme.', 'A summary should not merge distinct responsibilities.'),
        V('Vocabulary in context', 'What does “voluntary” mean here?', 'People can choose whether to take part.', ['Participation is unpaid in every case.', 'Only volunteers from outside the organisation can join.', 'Attendance is a formal target.'], 'The context makes participation optional; it does not specify pay.', 'Avoid importing another common meaning when the context supports a narrower one.'),
        V('Following written instructions', 'Complete the instruction: Discuss formal workload concerns with the ___.', 'line manager', ['buddy only', 'first available customer', 'scheme’s previous participants'], 'Workload is one of the matters assigned to the line manager.', 'Locate the exact type of concern in the responsibility list.')
      ]
    },
    {
      title: 'Approving small purchases',
      text: 'Team members can order routine supplies up to a total of £150 using the approved catalogue after their team lead confirms the need. Orders above £150 require procurement approval before the order is placed. The total includes delivery charges. Several items for the same planned requirement must be considered together; splitting them into smaller orders does not change the approval requirement. Software subscriptions use a separate approval process regardless of cost. The catalogue is updated monthly.',
      q: [
        V('Evidence and assumptions', 'Statement: A £90 software subscription can use the routine-supplies approval route.', 'False', ['True', 'Cannot say'], 'Software subscriptions use a separate process regardless of cost.', 'Check category-specific exceptions before applying a price threshold.'),
        V('Supported inferences', 'Which action follows the rule?', 'Include delivery when deciding whether an order exceeds £150.', ['Place an expensive order before asking procurement.', 'Split one planned requirement into smaller orders to avoid approval.', 'Order routine supplies without confirming the need.'], 'The total includes delivery, and approval must be obtained before ordering.', 'Distinguish a threshold’s definition from the order in which steps are performed.'),
        V('Summarising a passage', 'Which summary best represents the policy?', 'Routine purchases need approval based on the full requirement’s delivered cost, while software has a separate route.', ['Any individual item under £150 can be ordered freely.', 'Only delivery charges require procurement approval.', 'Software follows the catalogue’s usual threshold.'], 'This captures the combined-total rule and the separate software process.', 'A limit on a total is not automatically a limit on each item in isolation.'),
        V('Vocabulary in context', 'What does “routine supplies” mean here?', 'Ordinary items covered by the usual catalogue process', ['Every possible purchase, including software', 'Items required only in an emergency', 'Goods supplied without a price'], 'The phrase refers to ordinary catalogue purchases, with software explicitly handled separately.', 'Read the category alongside any examples or exclusions.'),
        V('Following written instructions', 'Complete the instruction: Obtain procurement approval ___ placing an order above £150.', 'before', ['after', 'instead of', 'only a month after'], 'The policy requires approval before the order is placed.', 'Small timing words can determine whether a procedure is followed correctly.')
      ]
    },
    {
      title: 'Maintenance alerts',
      text: 'A machine sends an amber alert when its operating hours reach the routine service threshold. Operators can continue using it until the next scheduled service if no fault symptoms are present. A red alert requires the machine to be stopped and reported immediately. A routine service does not replace the pre-use checks that operators carry out at the start of each shift. Maintenance records show when service was completed, but an absent entry must be investigated before concluding that no service occurred.',
      q: [
        V('Evidence and assumptions', 'Statement: Operators must still carry out shift-start checks even when the machine has received routine service.', 'True', ['False', 'Cannot say'], 'The passage explicitly says routine service does not replace pre-use checks at the start of each shift.', 'Two checks can serve separate purposes even when they concern the same machine.'),
        V('Supported inferences', 'What is the appropriate conclusion from a missing maintenance entry?', 'Further investigation is needed before deciding that service did not happen.', ['Service definitely never happened.', 'The machine must have a red alert.', 'The record can be ignored permanently.'], 'The last sentence directs investigation rather than an automatic conclusion.', 'An absent record is not necessarily proof of an absent event.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'Alert colours require different actions, while shift checks remain necessary and missing records need investigation.', ['All alerts require identical action and cancel routine checks.', 'An amber alert proves that a machine is faulty.', 'Completed maintenance guarantees no future faults.'], 'This reflects the graded alert response and the independent requirements for checking and records.', 'Avoid turning a conditional permission into an unconditional guarantee.'),
        V('Vocabulary in context', 'What is a “threshold” in this passage?', 'The specified level of operating hours that triggers a service alert', ['The entrance to the maintenance room', 'The exact time a fault must occur', 'The amount of money spent on service'], 'The alert is triggered when operating hours reach a defined level.', 'A familiar word may have a technical meaning established by the sentence.'),
        V('Following written instructions', 'Complete the instruction: On a red alert, stop the machine and report it ___.', 'immediately', ['at the next annual review', 'only after another shift', 'if the amber alert returns'], 'A red alert requires immediate stopping and reporting.', 'Read urgency words carefully; the instruction differs from the amber-alert rule.')
      ]
    },
    {
      title: 'A donation collection trial',
      text: 'A staff network put collection boxes in two offices for a four-week charity appeal. One office collected more items, but it also had more employees working on site. The network has not recorded how many different people contributed or the value of the items. The organisers want to report total items and items per on-site employee separately. Participation was optional and no individual contributions were tracked. The next appeal will keep collection boxes open for the same number of days in each office.',
      q: [
        V('Evidence and assumptions', 'Statement: Every on-site employee donated at least one item.', 'Cannot say', ['True', 'False'], 'Participation was optional and individual contributions were not tracked.', 'Do not infer participation counts from a total number of items.'),
        V('Supported inferences', 'Why report items per on-site employee as well as total items?', 'The offices differed in the number of employees on site.', ['Every donated item had equal value.', 'The organisers know exactly who donated.', 'Smaller offices are guaranteed to be more generous.'], 'A per-employee figure puts collections on a common scale when office sizes differ.', 'Use a common denominator for fair size-adjusted comparisons.'),
        V('Summarising a passage', 'Which is the best summary?', 'The appeal collected items in two offices, but differences in on-site staff and limited records require careful reporting.', ['The larger collection proves that more individuals contributed.', 'The trial measured total donation value for each employee.', 'All staff were required to donate the same number of items.'], 'The summary reflects the observed total and the limits on interpretation.', 'Keep total quantities, number of contributors and monetary value separate.'),
        V('Vocabulary in context', 'What does “tracked” mean here?', 'Recorded or monitored', ['Transported to another office', 'Divided into identical groups', 'Required by the organisers'], 'Individual contributions were not recorded or monitored.', 'Use the information being discussed to select the relevant meaning.'),
        V('Following written instructions', 'Complete the next appeal’s rule: Keep boxes open for the same number of ___ at each office.', 'days', ['donors', 'items', 'employees'], 'The final sentence specifies matching the number of collection days.', 'Choose the condition the organisers can standardise, exactly as stated.')
      ]
    },
    {
      title: 'Desk bookings',
      text: 'Staff book a desk when they expect to work in the project office. Bookings can be made up to two weeks ahead and should be cancelled promptly if plans change. A booking reserves a desk, not a particular seat, unless an approved adjustment specifies one. Meeting-room bookings are separate and do not include a desk reservation. The workplace team monitors unused bookings to estimate demand, but it does not treat one unused booking as proof of repeated misuse. Staff without a booking should contact reception before using an unreserved desk.',
      q: [
        V('Evidence and assumptions', 'Statement: Booking a meeting room also reserves a desk.', 'False', ['True', 'Cannot say'], 'The passage explicitly says meeting-room bookings do not include a desk reservation.', 'Do not assume related facilities share one booking process.'),
        V('Supported inferences', 'Which conclusion is supported?', 'Some approved adjustments can reserve a particular seat.', ['All bookings guarantee a chosen seat.', 'One unused booking proves repeated misuse.', 'Staff may book any number of months ahead.'], 'The seat-allocation rule has an explicit exception for approved adjustments.', 'An exception may support a limited claim even when the general rule is different.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'Desk reservations have advance-booking and cancellation rules, and are generally separate from specific seats and meeting rooms.', ['Every staff member is assigned the same permanent seat.', 'Unused bookings automatically trigger a misuse finding.', 'Reception is unnecessary for any unbooked visit.'], 'This summarises the booking structure without overstating the monitoring policy.', 'A general rule can be accurately summarised while retaining “generally” for an exception.'),
        V('Vocabulary in context', 'What does “promptly” mean here?', 'Without unnecessary delay', ['Only at the end of the fortnight', 'At a time chosen by reception', 'After making another booking'], 'The instruction asks people to cancel soon after their plans change.', 'Choose a meaning that captures urgency without inventing an exact time limit.'),
        V('Following written instructions', 'Complete the instruction: If you arrive without a desk booking, contact ___ first.', 'reception', ['the charity organisers', 'every meeting attendee', 'the equipment supplier'], 'The final sentence names reception as the first contact.', 'Follow the stated first step rather than assuming an empty desk is permission to use it.')
      ]
    },
    {
      title: 'Reporting a data incident',
      text: 'Employees should report a suspected data incident through the internal incident channel as soon as they notice it. They do not need to prove that information has been misused before reporting. The initial report should describe what happened, when it was noticed and which systems may be affected. The response team will decide what further investigation is needed. Employees should preserve relevant information and follow the response team’s instructions rather than deleting records to tidy the situation. This process also covers incidents discovered outside normal office hours.',
      q: [
        V('Evidence and assumptions', 'Statement: Employees must prove misuse before submitting a report.', 'False', ['True', 'Cannot say'], 'The passage explicitly says proof of misuse is not required before reporting.', 'Differentiate a suspicion threshold for reporting from proof required for a final finding.'),
        V('Supported inferences', 'Which action follows the stated process?', 'Preserve relevant information and report the suspicion promptly.', ['Delete records before contacting the response team.', 'Wait for office hours in every case.', 'Investigate every system fully before reporting.'], 'The policy prioritises prompt reporting and preservation, leaving investigation decisions to the response team.', 'Select an action within the employee’s stated responsibility.'),
        V('Summarising a passage', 'Which is the best summary?', 'Report suspected incidents promptly, preserve useful information, and let the response team direct further work.', ['Only proven misuse during office hours should be reported.', 'Employees should erase all traces before escalating.', 'A report must contain the completed investigation.'], 'The summary captures the reporting threshold, evidence preservation and role split.', 'A process summary should preserve the sequence of responsibility.'),
        V('Vocabulary in context', 'What does “suspected” mean here?', 'Thought possible but not yet established', ['Proven beyond all doubt', 'Known to be harmless', 'Already resolved by the response team'], 'The process explicitly allows reporting before proof of misuse.', 'Use the relationship between suspicion and proof to distinguish the options.'),
        V('Following written instructions', 'Complete the report requirement: Include what happened, when it was noticed and which ___ may be affected.', 'systems', ['customers are certainly at fault', 'employees should be dismissed', 'records have been deleted'], 'These are the three listed elements of the initial report.', 'Answer from the explicit checklist without adding outcomes that have not been established.')
      ]
    },
    {
      title: 'Digitising an archive',
      text: 'An archive team scans documents and checks a sample of the resulting images for readability. Documents with faint text are marked for individual review rather than included only in the routine sample. The original paper documents are retained until the digital copies pass the required checks. A successful scan means that an image file was created; it does not by itself confirm that every word is readable. The team has not yet set a date for disposing of any paper records. Access permissions are copied from the existing archive arrangements.',
      q: [
        V('Evidence and assumptions', 'Statement: A successful scan proves that every word is readable.', 'False', ['True', 'Cannot say'], 'The passage directly distinguishes file creation from confirmed readability.', 'Do not confuse successful completion of a technical step with successful quality verification.'),
        V('Supported inferences', 'Which action is required for faint documents?', 'Review them individually.', ['Rely only on the routine sample.', 'Discard them as soon as an image file exists.', 'Publish them without the existing permissions.'], 'Faint documents are explicitly marked for individual review.', 'Apply a special quality-control rule to the category named in it.'),
        V('Summarising a passage', 'Which summary best fits?', 'Digital images require readability checks, faint documents get individual review, and originals are retained until checks pass.', ['All scanned originals are immediately destroyed.', 'Creating a file automatically certifies its content.', 'New public access replaces existing archive permissions.'], 'The summary preserves the quality checks and retention condition.', 'Distinguish a prerequisite for disposal from a decided disposal date.'),
        V('Vocabulary in context', 'What does “retained” mean here?', 'Kept', ['Automatically destroyed', 'Made publicly available', 'Returned unread to the sender'], 'The original paper documents are kept while checks are pending.', 'A short plain synonym is often more accurate than an elaborate inference.'),
        V('Following written instructions', 'Complete the instruction: Preserve the existing archive’s access ___.', 'permissions', ['scan errors', 'disposal deadline', 'paper size in every digital display'], 'The final sentence says access permissions are copied from existing arrangements.', 'Find the specific feature carried over rather than assuming every feature is unchanged.')
      ]
    },
    {
      title: 'Selecting a training room',
      text: 'The training team needs a room for a workshop involving small-group discussion. A room’s advertised capacity is its maximum in a theatre layout; arranging tables for group work can reduce that capacity. The team will ask venues to confirm the capacity for the required layout before booking. The chosen venue must also offer step-free access and a reliable presentation connection. The lowest room-hire price will be considered only after those requirements are met. Refreshment charges are optional and will be compared separately.',
      q: [
        V('Evidence and assumptions', 'Statement: The advertised theatre capacity guarantees the same capacity for group-work tables.', 'False', ['True', 'Cannot say'], 'The passage says group-work layouts can reduce capacity.', 'Check whether a figure applies to the same conditions as the decision.'),
        V('Supported inferences', 'Which conclusion follows?', 'A cheap venue can still be unsuitable if it fails a required facility condition.', ['Refreshments are compulsory at every venue.', 'The largest theatre room must be selected.', 'Every venue offers a reliable presentation connection.'], 'Price is considered only after layout and facility requirements are met.', 'Minimum requirements can rule out a low-priced option.'),
        V('Summarising a passage', 'Which summary is best?', 'Check capacity for the actual layout and required facilities before comparing qualifying venue prices.', ['Select the lowest advertised price without further checks.', 'Compare only theatre capacity and refreshment cost.', 'All optional charges determine whether step-free access is needed.'], 'This expresses the ordered decision process and the relevant conditions.', 'Order matters when one decision is made only after another condition is satisfied.'),
        V('Vocabulary in context', 'What does “required layout” mean here?', 'The arrangement of tables and seats needed for the workshop', ['The design of the venue’s advertisement', 'The venue’s standard payment schedule', 'The city in which the room is located'], 'The passage contrasts theatre seating with the arrangement needed for small-group discussion.', 'Use the contrast between two examples to infer the term’s meaning.'),
        V('Following written instructions', 'Complete the instruction: Compare optional refreshment charges ___.', 'separately', ['as if they were compulsory', 'before checking any required facility', 'only after paying them'], 'The final sentence says optional refreshment charges will be compared separately.', 'Preserve qualifiers such as “optional” when applying the instruction.')
      ]
    },
    {
      title: 'Checking production quality',
      text: 'At the end of each shift, a quality team checks a sample of finished units. If a sampled unit fails, the entire batch is held for further investigation. Passing the sample check allows the batch to move to the next stage; it is not a claim that every unit has been individually examined. A new supplier’s first three batches receive a larger sample check than routine batches. The team records the sample size as well as the number of failures so that results from different checks can be compared properly.',
      q: [
        V('Evidence and assumptions', 'Statement: Passing the sample check establishes that every unit has been individually examined.', 'False', ['True', 'Cannot say'], 'The process samples units, and the passage explicitly rejects the claim that every unit was examined.', 'A sample result and a complete inspection provide different kinds of evidence.'),
        V('Supported inferences', 'Why record the sample size alongside failures?', 'A failure count is easier to interpret when the number examined is known.', ['All samples contain the same number of units.', 'Larger samples always have zero failures.', 'The next stage ignores quality results.'], 'Different checks can use different sample sizes, so the denominator matters.', 'Look for a denominator when interpreting a count or rate.'),
        V('Summarising a passage', 'Which summary is most accurate?', 'Sample results determine whether batches progress or are held, with extra sampling for new suppliers and sample sizes recorded.', ['All units are inspected and failures are ignored until the next shift.', 'New suppliers are exempt from the quality checks.', 'A passing sample proves every unit faultless.'], 'The summary captures the decision rule, new-supplier condition and comparison records.', 'Avoid replacing a sampling procedure with an absolute guarantee.'),
        V('Vocabulary in context', 'What does “held” mean here?', 'Kept from progressing while investigation takes place', ['Immediately thrown away', 'Given final approval', 'Removed from all records'], 'A failed sample causes a pause for investigation, not an automatic disposal decision.', 'Distinguish a temporary status from a final outcome.'),
        V('Following written instructions', 'Complete the instruction: Apply a larger sample check to a new supplier’s first ___ batches.', 'three', ['two', 'five', 'twelve'], 'The passage specifies the first three batches.', 'Read the exact quantity even when the wider rule seems familiar.')
      ]
    }
  ];
  function verbalQuestionIndices(level, variant) {
    if (variant === 'comprehension' || variant === 'apprentice') return level === 'foundation' ? [3, 4, 1] : [1, 3, 4, 0];
    if (variant === 'analysis') return level === 'foundation' ? [0, 3, 1] : [0, 1, 2, 3];
    return [0, 1, 2, 3, 4];
  }
  // A linked group chooses its passage and question independently of rng. Each
  // item can therefore use its own seed for answer shuffling while sharing the
  // same text with the other questions in that group.
  function generateVerbalSelection(rng, passageIndex, questionIndex, level, variant) {
    if (!Number.isInteger(passageIndex) || passageIndex < 0 || passageIndex >= verbalPassages.length) throw new Error('Invalid verbal passage selection');
    const row = verbalPassages[passageIndex];
    if (!Number.isInteger(questionIndex) || questionIndex < 0 || questionIndex >= row.q.length) throw new Error('Invalid verbal question selection');
    const [topic, prompt, correct, wrong, explanation, tip] = row.q[questionIndex];
    const speed = questionIndex === 3 || questionIndex === 4 ? 30 : 50;
    return item(rng, {
      topic, stimulus: passage(row.title, row.text), prompt, explanation,
      steps: ['Read the question and identify the relevant part of the passage.', explanation], tip,
      targetSeconds: variant === 'analysis' ? speed + 5 : speed,
      contentId: 'verbal-' + passageIndex + '-' + questionIndex
    }, correct, wrong);
  };
  generators.verbal = (rng, index, level, variant) => {
    const selected = rng.int(0, verbalPassages.length - 1);
    const allowed = verbalQuestionIndices(level, variant);
    return generateVerbalSelection(rng, selected, allowed[Math.abs(index) % allowed.length], level, variant);
  };
  window.SavilleVerbalSelection = Object.freeze({
    passageCount: verbalPassages.length,
    allowed: verbalQuestionIndices,
    generate: generateVerbalSelection
  });

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  function code(rng, length, digitsOnly = false) {
    const chars = digitsOnly ? '0123456789' : alphabet + '0123456789';
    return Array.from({length}, () => chars[rng.int(0, chars.length - 1)]).join('');
  }
  function mutate(rng, text, count = 1) {
    const chars = text.split(''), available = chars.map((_, i) => i).filter(i => /[A-Za-z0-9]/.test(chars[i]));
    const positions = rng.shuffle(available).slice(0, count);
    for (const position of positions) {
      const original = chars[position];
      const choices = /[0-9]/.test(original) ? '0123456789' : alphabet;
      chars[position] = rng.pick(choices.split('').filter(ch => ch !== original));
    }
    return {text: chars.join(''), positions};
  }
  const mono = value => `<code class="sa-check-code">${esc(value)}</code>`;
  const checkingTemplates = [
    function identicalCode(rng, level) {
      const length = level === 'foundation' ? 6 : level === 'stretch' ? 12 : 9;
      const original = code(rng, length);
      const wrong = new Set();
      while (wrong.size < 4) wrong.add(mutate(rng, original).text);
      const steps = [`Compare the options character by character with ${original}.`, `Only ${original} matches every character in the same position.`];
      return item(rng, {topic: 'Exact code matching', stimulus: `<p>Reference code</p><p>${mono(original)}</p>`, prompt: 'Which option exactly matches the reference?', explanation: steps.join(' '), steps,
        tip: 'Compare in short groups from left to right. Check every position, especially the first and last characters.', targetSeconds: level === 'stretch' ? 12 : 8}, original, [...wrong]);
    },
    function mismatchRow(rng, level) {
      const rows = 4, length = level === 'foundation' ? 5 : level === 'stretch' ? 10 : 7;
      const original = Array.from({length: rows}, () => code(rng, length));
      const fault = rng.int(0, rows - 1), changed = mutate(rng, original[fault]);
      const copied = original.map((v, i) => i === fault ? changed.text : v);
      const steps = [`Rows other than ${fault + 1} match exactly.`, `In row ${fault + 1}, character ${changed.positions[0] + 1} changes from ${original[fault][changed.positions[0]]} to ${copied[fault][changed.positions[0]]}.`];
      return item(rng, {topic: 'Finding a transcription error', stimulus: table('Compare the reference and entered codes', ['Row', 'Reference', 'Entered'], original.map((v, i) => [String(i + 1), v, copied[i]])),
        prompt: 'Which row contains an error?', explanation: steps.join(' '), steps, tip: 'Use the same scan order on every row. Mark the first mismatch mentally and then check the remaining characters if time permits.', targetSeconds: level === 'stretch' ? 18 : 14}, 'Row ' + (fault + 1), Array.from({length: rows}, (_, i) => 'Row ' + (i + 1)).filter((_, i) => i !== fault));
    },
    function countErrors(rng, level) {
      const length = level === 'foundation' ? 6 : level === 'stretch' ? 12 : 9;
      const reference = code(rng, length, true), faults = rng.int(0, 4), changed = mutate(rng, reference, faults);
      const steps = [faults ? `Mismatches occur at ${changed.positions.length === 1 ? 'position' : 'positions'} ${changed.positions.map(i => i + 1).sort((a, b) => a - b).join(', ')}.` : 'Every character matches in the same position.', `There ${faults === 1 ? 'is 1 mismatched character' : 'are ' + faults + ' mismatched characters'}.`];
      return item(rng, {topic: 'Counting character differences', stimulus: table('Compare each character in the same position', ['Reference', 'Entered'], [[reference, changed.text]]), prompt: 'How many character positions differ?', explanation: steps.join(' '), steps,
        tip: 'Count mismatched positions, not pairs of digits or groups. Compare left to right without skipping repeated digits.', targetSeconds: level === 'stretch' ? 16 : 12}, String(faults), ['0', '1', '2', '3', '4'].filter(v => Number(v) !== faults));
    },
    function matchRecord(rng, level) {
      const surnames = ['Mason', 'Bennett', 'Foster', 'Clarke', 'Walton', 'Hughes', 'Sharma', 'Patel', 'Morgan', 'Turner'];
      const initials = rng.pick(alphabet.split('')), surname = rng.pick(surnames), dept = rng.pick(['D12', 'K24', 'M17', 'P31']);
      const referenceCode = code(rng, level === 'stretch' ? 7 : 5, true);
      const original = `${surname}, ${initials} · ${dept} · ${referenceCode}`;
      const wrong = [
        `${surname}, ${rng.pick(alphabet.split('').filter(x => x !== initials))} · ${dept} · ${referenceCode}`,
        `${surname}, ${initials} · ${mutate(rng, dept).text} · ${referenceCode}`,
        `${surname}, ${initials} · ${dept} · ${mutate(rng, referenceCode).text}`,
        `${rng.pick(surnames.filter(x => x !== surname))}, ${initials} · ${dept} · ${referenceCode}`
      ];
      const steps = [`The surname and initial must be ${surname}, ${initials}.`, `The department must be ${dept} and the identifier must be ${referenceCode}.`, 'Only one option matches all three fields.'];
      return item(rng, {topic: 'Checking multiple fields', stimulus: table('Reference record', ['Name', 'Department', 'Identifier'], [[`${surname}, ${initials}`, dept, referenceCode]]), prompt: 'Which entered record is completely correct?', explanation: steps.join(' '), steps,
        tip: 'Check the fields in a fixed order. Do not accept a record because its name matches if the department or identifier differs.', targetSeconds: level === 'stretch' ? 17 : 13}, original, wrong);
    },
    function amountError(rng, level) {
      const amounts = Array.from({length: 4}, () => rng.int(12, 98) * 10 + rng.int(10, 89) / 100);
      const row = rng.int(0, 3), source = amounts.map(v => v.toFixed(2));
      const mutation = mutate(rng, source[row]);
      const entered = source.map((s, i) => i === row ? mutation.text : s);
      const steps = [`The reference in row ${row + 1} is £${source[row]}.`, `The entered value is £${entered[row]}; these differ. The other rows are exact copies.`];
      return item(rng, {topic: 'Checking amounts and decimals', stimulus: table('Invoice entry check', ['Row', 'Reference amount', 'Entered amount'], source.map((v, i) => [i + 1, '£' + v, '£' + entered[i]])), prompt: 'Which row has an incorrectly copied amount?', explanation: steps.join(' '), steps,
        tip: 'Check digits on both sides of the decimal point. A change in pennies still counts as an error.', targetSeconds: 14}, 'Row ' + (row + 1), ['Row 1', 'Row 2', 'Row 3', 'Row 4'].filter((_, i) => i !== row));
    },
    function identicalRows(rng, level) {
      const length = level === 'foundation' ? 5 : level === 'stretch' ? 10 : 7;
      const source = Array.from({length: 4}, () => code(rng, length));
      const winner = rng.int(0, 3);
      const entered = source.map((s, i) => i === winner ? s : mutate(rng, s).text);
      const steps = [`Row ${winner + 1} contains ${source[winner]} in both columns.`, 'Each other row contains at least one different character.'];
      return item(rng, {topic: 'Finding an accurate row', stimulus: table('Quality check: one row is accurate', ['Row', 'Source', 'Copy'], source.map((s, i) => [i + 1, s, entered[i]])), prompt: 'Which row has no copying error?', explanation: steps.join(' '), steps,
        tip: 'Notice whether the question asks for an error or an accurate row before you start scanning.', targetSeconds: level === 'stretch' ? 18 : 14}, 'Row ' + (winner + 1), ['Row 1', 'Row 2', 'Row 3', 'Row 4'].filter((_, i) => i !== winner));
    }
  ];
  generators.checking = (rng, index, level) => checkingTemplates[Math.abs(index) % checkingTemplates.length](rng, level);
  window.SavilleCoreInfo = Object.freeze({
    verbalPassages: verbalPassages.length,
    verbalQuestions: verbalPassages.reduce((n, p) => n + p.q.length, 0),
    numericalTemplates: numericTemplates.length,
    checkingTemplates: checkingTemplates.length,
    version: '1'
  });
})();
