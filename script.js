// URL Google Sheets CSV
const csvUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQlMVd5oBfvtH1e-bwKNwWlyIf3uQSzCWaH6_2WcBk_cKIRrG6omuwm0LNvyoBwNvKXj7i-0C4TH1WQ/pub?output=csv';

// Variabel global
let data = {};
let categories = [];

// Fungsi untuk parse CSV sederhana (asumsikan tidak ada quotes atau comma dalam data)
function parseCSV(csvText) {
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',');
    const rows = lines.slice(1).map(line => line.split(','));
    
    // Asumsikan kolom pertama adalah "Kategori"
    const categoryIndex = 0;
    
    rows.forEach(row => {
        const category = row[categoryIndex].trim();
        if (!data[category]) {
            data[category] = [];
            categories.push(category);
        }
        const item = {};
        headers.forEach((header, index) => {
            item[header.trim()] = row[index] ? row[index].trim() : '';
        });
        data[category].push(item);
    });
}

// Fungsi untuk membuat menu
function createMenu() {
    const menuList = document.getElementById('menu-list');
    categories.forEach(category => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = '#';
        a.textContent = category;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            showCategory(category);
            // Set active class
            document.querySelectorAll('.sidebar a').forEach(link => link.classList.remove('active'));
            a.classList.add('active');
        });
        li.appendChild(a);
        menuList.appendChild(li);
    });
}

// Fungsi untuk menampilkan data kategori
function showCategory(category) {
    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = `<h1>${category}</h1>`;
    
    const items = data[category];
    if (!items || items.length === 0) {
        contentArea.innerHTML += '<p>Tidak ada data untuk kategori ini.</p>';
        return;
    }
    
    // Jika data sedikit (<=5), tampilkan sebagai card; jika banyak, tabel
    if (items.length <= 5) {
        const cardContainer = document.createElement('div');
        cardContainer.className = 'card-container';
        items.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            let cardContent = `<h3>${item.Nama || 'Data'}</h3>`;
            Object.keys(item).forEach(key => {
                if (key !== 'Kategori' && key !== 'Nama') {
                    cardContent += `<p><strong>${key}:</strong> ${item[key]}</p>`;
                }
            });
            card.innerHTML = cardContent;
            cardContainer.appendChild(card);
        });
        contentArea.appendChild(cardContainer);
    } else {
        const tableContainer = document.createElement('div');
        tableContainer.className = 'table-container';
        let tableHTML = '<table><thead><tr>';
        // Header dari keys item pertama
        const keys = Object.keys(items[0]);
        keys.forEach(key => {
            if (key !== 'Kategori') {
                tableHTML += `<th>${key}</th>`;
            }
        });
        tableHTML += '</tr></thead><tbody>';
        items.forEach(item => {
            tableHTML += '<tr>';
            keys.forEach(key => {
                if (key !== 'Kategori') {
                    tableHTML += `<td>${item[key]}</td>`;
                }
            });
            tableHTML += '</tr>';
        });
        tableHTML += '</tbody></table>';
        tableContainer.innerHTML = tableHTML;
        contentArea.appendChild(tableContainer);
    }
}

// Fungsi utama untuk fetch dan inisialisasi
async function init() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const contentArea = document.getElementById('content-area');
    
    try {
        loading.style.display = 'block';
        error.style.display = 'none';
        contentArea.style.display = 'none';
        
        const response = await fetch(csvUrl);
        if (!response.ok) {
            throw new Error('Gagal mengambil data');
        }
        const csvText = await response.text();
        parseCSV(csvText);
        createMenu();
        
        loading.style.display = 'none';
        contentArea.style.display = 'block';
    } catch (err) {
        console.error(err);
        loading.style.display = 'none';
        error.style.display = 'block';
    }
}

// Jalankan saat halaman load
document.addEventListener('DOMContentLoaded', init);