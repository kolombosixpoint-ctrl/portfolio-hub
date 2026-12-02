const demoBranches = {
  westlands: {
    name: "Westlands",
    sales: 184250,
    transactions: 126,
    lowStock: 8,
    products: 1240,
    avgBasket: 1625,
    fulfillment: 96,
    topCategory: "Fresh produce",
    topCategoryValue: 39880,
    activity: [
      ["KM-WE-0418", "10:42", "M. Wanjiku", 4850],
      ["KM-WE-0417", "10:39", "J. Otieno", 1270],
      ["KM-WE-0416", "10:31", "A. Njeri", 6380],
      ["KM-WE-0415", "10:26", "M. Wanjiku", 920]
    ],
    stock: [["Maize flour, 2 kg", "6 left"], ["Cooking oil, 1 L", "4 left"], ["Bar soap, 800 g", "3 left"]]
  },
  nakuru: {
    name: "Nakuru",
    sales: 126900,
    transactions: 94,
    lowStock: 13,
    products: 1186,
    avgBasket: 1485,
    fulfillment: 93,
    topCategory: "Household essentials",
    topCategoryValue: 28640,
    activity: [
      ["KM-NA-0281", "10:44", "P. Chebet", 2180],
      ["KM-NA-0280", "10:38", "D. Kiptoo", 740],
      ["KM-NA-0279", "10:22", "P. Chebet", 3960],
      ["KM-NA-0278", "10:17", "L. Achieng", 1530]
    ],
    stock: [["Rice, 5 kg", "5 left"], ["Milk, 500 ml", "7 left"], ["Wheat flour, 2 kg", "4 left"]]
  },
  kisumu: {
    name: "Kisumu",
    sales: 98500,
    transactions: 73,
    lowStock: 5,
    products: 1098,
    avgBasket: 1340,
    fulfillment: 97,
    topCategory: "Beverages",
    topCategoryValue: 21460,
    activity: [
      ["KM-KI-0192", "10:41", "E. Akinyi", 3270],
      ["KM-KI-0191", "10:33", "C. Odhiambo", 1180],
      ["KM-KI-0190", "10:20", "E. Akinyi", 5720],
      ["KM-KI-0189", "10:11", "R. Ouma", 860]
    ],
    stock: [["Sugar, 2 kg", "8 left"], ["Tea leaves, 500 g", "5 left"], ["Eggs, tray", "6 left"]]
  }
};

const currency = new Intl.NumberFormat("en-KE", {
  style: "currency",
  currency: "KES",
  maximumFractionDigits: 0
});

const branchSelect = document.querySelector("#branch-select");
const navigationLinks = [...document.querySelectorAll(".navigation .nav-link")];
const today = new Date();

document.querySelector("#today-weekday").textContent = new Intl.DateTimeFormat("en-KE", {
  weekday: "long"
}).format(today).toUpperCase();
document.querySelector("#today-date").textContent = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric"
}).format(today).toUpperCase();

function renderBranch(branchKey) {
  const branch = demoBranches[branchKey];
  document.querySelector("#sales-total").textContent = currency.format(branch.sales);
  document.querySelector("#sales-change").textContent = `Across ${branch.transactions} transactions`;
  document.querySelector("#low-stock").textContent = String(branch.lowStock).padStart(2, "0");
  document.querySelector("#active-products").textContent = branch.products.toLocaleString("en-KE");
  document.querySelector("#watch-count").textContent = String(branch.lowStock).padStart(2, "0");
  document.querySelector("#branch-name").textContent = branch.name;
  document.querySelector("#top-category").textContent = branch.topCategory;
  document.querySelector("#top-category-value").textContent = currency.format(branch.topCategoryValue);
  document.querySelector("#avg-basket").textContent = currency.format(branch.avgBasket);
  document.querySelector("#fulfillment-rate").textContent = `${branch.fulfillment}%`;

  document.querySelector("#sales-rows").innerHTML = branch.activity.map(([reference, time, staff, amount]) => `
    <tr>
      <td>${reference}</td>
      <td>${time}</td>
      <td>${staff}</td>
      <td class="align-right-cell">${currency.format(amount)}</td>
    </tr>
  `).join("");

  document.querySelector("#stock-list").innerHTML = branch.stock.map(([product, quantity]) => `
    <li><span>${product}</span><span>${quantity}</span></li>
  `).join("");
}

branchSelect.addEventListener("change", (event) => renderBranch(event.target.value));
navigationLinks.forEach((link) => {
  link.addEventListener("click", () => {
    navigationLinks.forEach((item) => {
      item.classList.remove("active");
      item.removeAttribute("aria-current");
    });
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  });
});
renderBranch(branchSelect.value);