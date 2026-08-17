var ADMIN_SECRET = "Chaudharyarkam01";

var defaultProducts = [
  { id: 1, name: "Eucalyptus and Citrus", brand: "Known Coder", category: "Soaps", price: 12, originalPrice: 15, discount: 20, stock: 12, image: "h1.webp" },
  { id: 2, name: "Sage and Cedarwood", brand: "Known Coder", category: "Soaps", price: 12, originalPrice: 15, discount: 20, stock: 8, image: "h2.webp" },
  { id: 3, name: "Sandalwood and Rose", brand: "Known Coder", category: "Soaps", price: 12, originalPrice: 15, discount: 20, stock: 15, image: "h3.webp" }
];

function showToast(msg) {
  var t = document.getElementById("toast-box");
  if (!t) return;
  document.getElementById("toast-msg").innerText = msg;
  t.classList.remove("hidden");
  t.classList.add("flex");
  setTimeout(function() {
    t.classList.add("hidden");
    t.classList.remove("flex");
  }, 2500);
}

function handleLogin(e) {
  e.preventDefault();
  var entered = document.getElementById("password-input").value;
  if (entered === ADMIN_SECRET) {
    // Corrected to adminAuth
    sessionStorage.setItem("adminAuth", "true");
    document.getElementById("auth-error").classList.add("hidden");
    document.getElementById("password-input").value = "";
    showDashboard();
    showToast("Welcome to Known Coder Console");
  } else {
    document.getElementById("auth-error").classList.remove("hidden");
  }
}

function handleLogout() {
  // Corrected to adminAuth
  sessionStorage.removeItem("adminAuth");
  document.getElementById("login-screen").classList.remove("hidden");
  document.getElementById("dashboard-screen").classList.add("hidden");
  showToast("Console Locked");
}

function showDashboard() {
  document.getElementById("login-screen").classList.add("hidden");
  document.getElementById("dashboard-screen").classList.remove("hidden");

  if (!localStorage.getItem("admin_products")) {
    localStorage.setItem("admin_products", JSON.stringify(defaultProducts));
  }

  localStorage.removeItem("user_orders");

  renderProducts();
  renderOrders();
}

function switchTab(tab) {
  var tabs = ["inventory", "orders", "analytics"];
  for (var i = 0; i < tabs.length; i++) {
    var t = tabs[i];
    document.getElementById("tab-" + t).classList.add("hidden");
    var btn = document.getElementById("tab-btn-" + t);
    btn.className = "px-5 py-2.5 rounded-full text-xs uppercase tracking-[1.5px] font-medium whitespace-nowrap bg-transparent text-[#1a1a1a] border border-[#d4cfc4]";
  }
  document.getElementById("tab-" + tab).classList.remove("hidden");
  document.getElementById("tab-btn-" + tab).className = "px-5 py-2.5 rounded-full text-xs uppercase tracking-[1.5px] font-medium whitespace-nowrap bg-[#1a1a1a] text-[#EFECE6]";
}

// ---------------- PRODUCTS LOGIC ----------------
function getProducts() {
  return JSON.parse(localStorage.getItem("admin_products") || "[]");
}

function setProducts(list) {
  localStorage.setItem("admin_products", JSON.stringify(list));
}

function renderProducts() {
  var products = getProducts();
  var q = document.getElementById("search-input").value.toLowerCase();
  var cat = document.getElementById("category-filter").value;
  var tbody = document.getElementById("product-table-body");

  var filtered = products.filter(function(p) {
    var matchesSearch = p.name.toLowerCase().indexOf(q) !== -1 || (p.brand && p.brand.toLowerCase().indexOf(q) !== -1);
    var matchesCat = cat === "All" || p.category === cat;
    return matchesSearch && matchesCat;
  });

  document.getElementById("tab-prod-count").innerText = products.length;
  document.getElementById("kpi-products").innerText = products.length + " Items";

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="py-6 text-center text-[#777] text-xs">No matching items found.</td></tr>';
    return;
  }

  var html = "";
  for (var i = 0; i < filtered.length; i++) {
    var p = filtered[i];
    var inStock = (p.stock || 0) > 0;
    var badgeColor = inStock ? "border border-[#2D382B] text-[#2D382B]" : "border border-rose-400 text-rose-700";
    var badgeText = inStock ? "In Stock (" + p.stock + ")" : "Out of Stock";

    html += '<tr class="hover:bg-[#EFECE6]/50">';
    html += '<td class="py-3.5 flex items-center space-x-3"><img src="' + p.image + '" class="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-xl bg-[#E3DFD8]" onerror="this.src=\'h1.webp\'" />';
    html += '<div><p class="font-serif text-xs sm:text-sm font-normal text-[#1a1a1a]">' + p.name + '</p><p class="text-[9px] sm:text-[10px] text-[#777] uppercase tracking-wider">' + (p.brand || 'KNOWN CODER') + '</p></div></td>';
    html += '<td class="py-3.5 text-xs text-[#555]">' + p.category + '</td>';
    html += '<td class="py-3.5"><span class="px-2.5 py-1 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider ' + badgeColor + '">' + badgeText + '</span></td>';
    html += '<td class="py-3.5 text-xs sm:text-sm font-medium text-[#1a1a1a]">$' + Number(p.price).toFixed(2) + '</td>';
    html += '<td class="py-3.5 text-right space-x-1 sm:space-x-2 whitespace-nowrap"><button onclick="openEditModal(' + p.id + ')" class="px-2.5 sm:px-3 py-1 border border-[#1a1a1a] rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider hover:bg-[#1a1a1a] hover:text-white transition-all">Edit</button><button onclick="handleDeleteProduct(' + p.id + ')" class="px-2.5 sm:px-3 py-1 border border-rose-400 text-rose-700 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider hover:bg-rose-50 transition-all">Delete</button></td>';
    html += '</tr>';
  }
  tbody.innerHTML = html;
}

function openAddModal() {
  document.getElementById("product-form").reset();
  document.getElementById("form-id").value = "";
  document.getElementById("modal-title").innerText = "Add New Botanical Item";
  document.getElementById("modal-submit-btn").innerText = "Save to Catalog";
  document.getElementById("product-modal").classList.remove("hidden");
}

function openEditModal(id) {
  var products = getProducts();
  var p = products.find(function(item) { return item.id === id; });
  if (!p) return;

  document.getElementById("form-id").value = p.id;
  document.getElementById("form-name").value = p.name;
  document.getElementById("form-brand").value = p.brand || "";
  document.getElementById("form-category").value = p.category;
  document.getElementById("form-price").value = p.price;
  document.getElementById("form-mrp").value = p.originalPrice || p.price;
  document.getElementById("form-stock").value = p.stock;
  document.getElementById("form-image").value = p.image;

  document.getElementById("modal-title").innerText = "Edit Item Details";
  document.getElementById("modal-submit-btn").innerText = "Save Changes";
  document.getElementById("product-modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("product-modal").classList.add("hidden");
}

function handleProductSubmit(e) {
  e.preventDefault();
  var products = getProducts();
  var id = document.getElementById("form-id").value;
  var price = Number(document.getElementById("form-price").value);
  var originalPrice = Number(document.getElementById("form-mrp").value || price);
  var discount = originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;

  var obj = {
    id: id ? Number(id) : Date.now(),
    name: document.getElementById("form-name").value,
    brand: document.getElementById("form-brand").value,
    category: document.getElementById("form-category").value,
    price: price,
    originalPrice: originalPrice,
    discount: discount,
    stock: Number(document.getElementById("form-stock").value),
    image: document.getElementById("form-image").value
  };

  if (id) {
    var index = products.findIndex(function(p) { return p.id === Number(id); });
    products[index] = obj;
    showToast("Product updated");
  } else {
    products.unshift(obj);
    showToast("New product published");
  }

  setProducts(products);
  closeModal();
  renderProducts();
}

function handleDeleteProduct(id) {
  if (window.confirm("Remove this product from catalog?")) {
    var products = getProducts();
    products = products.filter(function(p) { return p.id !== id; });
    setProducts(products);
    renderProducts();
    showToast("Product removed");
  }
}

// ---------------- ORDERS & ANALYTICS CALCULATION ----------------
function getOrders() {
  var raw = JSON.parse(localStorage.getItem("store_orders") || "[]");
  var uniqueMap = {};
  var uniqueList = [];
  for (var i = 0; i < raw.length; i++) {
    var item = raw[i];
    var id = item.orderId || item.id || ("ORD-" + (i + 1));
    item.orderId = id;
    if (!uniqueMap[id]) {
      uniqueMap[id] = true;
      uniqueList.push(item);
    }
  }
  return uniqueList;
}

function saveOrders(ordersList) {
  localStorage.setItem("store_orders", JSON.stringify(ordersList));
}

function renderOrders() {
  var orders = getOrders();
  var tbody = document.getElementById("order-table-body");
  
  var deliveredRevenue = 0;
  var pipelineRevenue = 0;
  var pendingOrders = 0;
  var deliveredOrders = 0;
  var shippedOrders = 0;
  var cancelledOrders = 0;

  for (var i = 0; i < orders.length; i++) {
    var o = orders[i];
    var tot = Number(o.price || o.total || 0);
    var st = o.status || "Pending";

    if (st === "Delivered") {
      deliveredRevenue += tot;
      deliveredOrders++;
    } else if (st === "Pending") {
      pipelineRevenue += tot;
      pendingOrders++;
    } else if (st === "Shipped") {
      pipelineRevenue += tot;
      shippedOrders++;
    } else if (st === "Cancelled") {
      cancelledOrders++;
    }
  }

  var totalOrdersCount = orders.length;
  var aov = totalOrdersCount > 0 ? (deliveredRevenue + pipelineRevenue) / totalOrdersCount : 0;

  // Top Metric Cards
  document.getElementById("kpi-revenue").innerText = "$" + deliveredRevenue.toFixed(2);
  document.getElementById("kpi-pending").innerText = pendingOrders + " Active";
  document.getElementById("kpi-cancelled").innerText = cancelledOrders + " Cancelled";
  document.getElementById("kpi-orders").innerText = totalOrdersCount + " Orders";
  document.getElementById("tab-order-count").innerText = totalOrdersCount;

  // Analytics Detailed Cards
  document.getElementById("ana-realized-rev").innerText = "$" + deliveredRevenue.toFixed(2);
  document.getElementById("ana-pipeline-rev").innerText = "$" + pipelineRevenue.toFixed(2);
  document.getElementById("ana-aov").innerText = "$" + aov.toFixed(2);

  // Analytics Percentages & Bars
  var pctDel = totalOrdersCount > 0 ? Math.round((deliveredOrders / totalOrdersCount) * 100) : 0;
  var pctPen = totalOrdersCount > 0 ? Math.round(((pendingOrders + shippedOrders) / totalOrdersCount) * 100) : 0;
  var pctCan = totalOrdersCount > 0 ? Math.round((cancelledOrders / totalOrdersCount) * 100) : 0;

  document.getElementById("pct-delivered").innerText = pctDel + "% (" + deliveredOrders + ")";
  document.getElementById("pct-pending").innerText = pctPen + "% (" + (pendingOrders + shippedOrders) + ")";
  document.getElementById("pct-cancelled").innerText = pctCan + "% (" + cancelledOrders + ")";

  document.getElementById("bar-delivered").style.width = pctDel + "%";
  document.getElementById("bar-pending").style.width = pctPen + "%";
  document.getElementById("bar-cancelled").style.width = pctCan + "%";

  // Operational Counts
  document.getElementById("stat-total-orders").innerText = totalOrdersCount;
  document.getElementById("stat-delivered").innerText = deliveredOrders;
  document.getElementById("stat-pending-shipped").innerText = pendingOrders + shippedOrders;
  document.getElementById("stat-cancelled").innerText = cancelledOrders;

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="py-8 text-center text-[#777] text-xs">No client orders placed yet.</td></tr>';
    return;
  }

  var html = "";
  for (var j = 0; j < orders.length; j++) {
    var ord = orders[j];
    var orderId = ord.orderId;
    var custName = ord.customerName || ord.customer || "Online Client";
    var custPhone = ord.mobile || ord.phone || "N/A";
    var custAddress = ord.address || "N/A";
    var orderDate = ord.date || new Date().toISOString().split("T")[0];
    var orderTotal = Number(ord.price || ord.total || 0);
    var orderStatus = ord.status || "Pending";
    var prodTitle = ord.productName || ord.name || "Handcrafted Botanical Soap";
    var prodImg = ord.productImg || ord.image || ord.img || "h1.webp";

    var statusClass = orderStatus === "Delivered" ? "border border-[#2D382B] text-[#2D382B]" : (orderStatus === "Shipped" ? "border border-indigo-400 text-indigo-700" : (orderStatus === "Cancelled" ? "border border-rose-400 text-rose-700" : "border border-amber-500 text-amber-800"));

    html += '<tr class="hover:bg-[#EFECE6]/50 align-top">';
    
    // Product Image + Title
    html += '<td class="py-4 flex items-center space-x-3">';
    html += '<img src="' + prodImg + '" class="w-11 h-11 sm:w-12 sm:h-12 object-cover rounded-xl bg-[#E3DFD8] border border-[#d4cfc4] shrink-0" onerror="this.src=\'h1.webp\'" />';
    html += '<div><p class="font-serif text-xs sm:text-sm font-normal text-[#1a1a1a]">' + prodTitle + '</p><p class="text-[9px] sm:text-[10px] text-[#777] font-mono">#' + orderId + '</p></div>';
    html += '</td>';

    // Customer
    html += '<td class="py-4"><p class="font-medium text-xs text-[#1a1a1a]">' + custName + '</p><p class="text-[11px] text-[#777]">📞 ' + custPhone + '</p></td>';
    
    // Address
    html += '<td class="py-4 text-xs text-[#555] max-w-[180px] sm:max-w-xs"><p class="line-clamp-2">' + custAddress + '</p></td>';
    
    // Date & Price
    html += '<td class="py-4 text-xs text-[#777] whitespace-nowrap">' + orderDate + '</td>';
    html += '<td class="py-4 text-xs sm:text-sm font-medium text-[#1a1a1a] whitespace-nowrap">$' + orderTotal.toFixed(2) + '</td>';
    
    // Status Badge
    html += '<td class="py-4 whitespace-nowrap"><span class="px-2.5 sm:px-3 py-1 rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider ' + statusClass + '">' + orderStatus + '</span></td>';
    
    // Action Buttons
    html += '<td class="py-4 text-right space-x-1 sm:space-x-2 whitespace-nowrap">';
    html += '<button onclick="window.print()" class="px-2.5 sm:px-3 py-1 border border-[#1a1a1a] rounded-full text-[9px] sm:text-[10px] uppercase tracking-wider hover:bg-[#1a1a1a] hover:text-white transition-all">Print</button>';
    html += '<select onchange="handleOrderStatusChange(\'' + orderId + '\', this.value)" class="bg-white border border-[#d4cfc4] text-xs px-2.5 sm:px-3 py-1 rounded-full text-[#1a1a1a] outline-none cursor-pointer"><option value="Pending" ' + (orderStatus === "Pending" ? "selected" : "") + '>Pending</option><option value="Shipped" ' + (orderStatus === "Shipped" ? "selected" : "") + '>Shipped</option><option value="Delivered" ' + (orderStatus === "Delivered" ? "selected" : "") + '>Delivered</option><option value="Cancelled" ' + (orderStatus === "Cancelled" ? "selected" : "") + '>Cancelled</option></select>';
    html += '<button onclick="handleDeleteOrder(\'' + orderId + '\')" class="px-2 py-1 text-rose-600 hover:text-rose-800 font-bold text-sm">✕</button>';
    html += '</td></tr>';
  }
  tbody.innerHTML = html;
}

function handleOrderStatusChange(orderId, newStatus) {
  var orders = getOrders();
  for (var i = 0; i < orders.length; i++) {
    if (orders[i].orderId === orderId) {
      orders[i].status = newStatus;
      break;
    }
  }
  saveOrders(orders);
  renderOrders();
  showToast("Status updated: " + newStatus);
}

function handleDeleteOrder(orderId) {
  if (confirm("Delete this order?")) {
    var orders = getOrders();
    orders = orders.filter(function(o) {
      return o.orderId !== orderId;
    });
    saveOrders(orders);
    renderOrders();
    showToast("Order deleted");
  }
}

// Check session on page load
if (sessionStorage.getItem("adminAuth") === "true") {
  showDashboard();
}