document.addEventListener('DOMContentLoaded', () => {
    // ==================== DARK MODE FUNCTIONALITY ====================
    function initDarkMode() {
        const themeToggle = document.getElementById('theme-toggle');
        const themeIcon = themeToggle.querySelector('.theme-icon');
        
        // Check for saved theme preference or prefer OS theme
        const savedTheme = localStorage.getItem('theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        
        // Set initial theme
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.setAttribute('data-theme', 'dark');
            themeIcon.textContent = '☀️';
        } else {
            document.documentElement.setAttribute('data-theme', 'light');
            themeIcon.textContent = '🌙';
        }
        
        // Toggle theme
        themeToggle.addEventListener('click', function() {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            themeIcon.textContent = newTheme === 'light' ? '🌙' : '☀️';
            localStorage.setItem('theme', newTheme);
            
            showToast(`Mode ${newTheme === 'dark' ? 'gelap' : 'terang'} diaktifkan`, 'success');
        });
    }

    // Toast notification function
    function showToast(message, type = 'info') {
        const existingToasts = document.querySelectorAll('.toast');
        existingToasts.forEach(toast => toast.remove());
        
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.textContent = message;
        document.body.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Add CSS animations
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
    document.head.appendChild(style);

    // Initialize dark mode
    initDarkMode();

    // ==================== BUDGET MANAGER FUNCTIONALITY ====================

    // --- KUNCI PENYIMPANAN ---
    const BUDGET_KEY = 'budgetMingguanData';
    const HISTORY_KEY = 'budgetHistoryData';

    // --- DAFTAR ELEMEN ---
    // (Elemen Dashboard)
    const sisaMakanEl = document.getElementById('sisa-makan');
    const sisaJajan1El = document.getElementById('sisa-jajan1');
    const sisaJajan2El = document.getElementById('sisa-jajan2');
    const sisaBulananEl = document.getElementById('sisa-bulanan');
    const sisaTabunganEl = document.getElementById('sisa-tabungan');
    const inputMakanEl = document.getElementById('input-makan');
    const inputJajan1El = document.getElementById('input-jajan1');
    const inputJajan2El = document.getElementById('input-jajan2');
    const btnMakan = document.getElementById('btn-makan');
    const btnJajan1 = document.getElementById('btn-jajan1');
    const btnJajan2 = document.getElementById('btn-jajan2');
    const btnTransfer = document.getElementById('btn-transfer');
    const btnReset = document.getElementById('btn-reset');
    const cardMakan = document.getElementById('section-makan');
    const cardJajan1 = document.getElementById('section-jajan1');
    const cardJajan2 = document.getElementById('section-jajan2');
    const totalTabunganEl = document.getElementById('total-tabungan-display');
    const btnResetTotal = document.getElementById('btn-reset-total');
    const btnHabiskanMakan = document.getElementById('btn-habiskan-makan');
    const btnHabiskanJajan1 = document.getElementById('btn-habiskan-jajan1');
    const btnHabiskanJajan2 = document.getElementById('btn-habiskan-jajan2');

    // Elemen Kartu Darurat
    const inputDarurat = document.getElementById('input-darurat');
    const btnDarurat = document.getElementById('btn-darurat');

    // Elemen Navigasi dan Laporan
    const currentDateEl = document.getElementById('current-date');
    const navDashboard = document.getElementById('nav-dashboard');
    const navLaporan = document.getElementById('nav-laporan');
    const pageDashboard = document.getElementById('page-dashboard');
    const pageLaporan = document.getElementById('page-laporan');
    const reportBodyEl = document.getElementById('report-body');
    const btnResetLaporan = document.getElementById('btn-reset-laporan');

    // --- BUDGET AWAL (DEFAULT) ---
    const DEFAULT_BUDGETS = {
        makan: 140000,
        jajan1: 60000,
        jajan2: 60000,
        bulanan: 21250,
        tabungan: 68750,
        totalTabungan: 0
    };

    // --- ACCORDION FUNCTIONALITY ---
    const accordionItems = document.querySelectorAll('.accordion-item');

    accordionItems.forEach(item => {
        const header = item.querySelector('.accordion-header');
        
        header.addEventListener('click', function() {
            const isActive = item.classList.contains('active');
            
            // Close all accordions
            accordionItems.forEach(otherItem => {
                otherItem.classList.remove('active');
            });
            
            // Open clicked accordion if it wasn't active
            if (!isActive) {
                item.classList.add('active');
            }
        });
    });

    // Expand all button
    document.getElementById('btn-expand-all')?.addEventListener('click', function() {
        accordionItems.forEach(item => {
            item.classList.add('active');
        });
        showToast('Semua section dibuka', 'success');
    });
    
    // Collapse all button
    document.getElementById('btn-collapse-all')?.addEventListener('click', function() {
        accordionItems.forEach(item => {
            item.classList.remove('active');
        });
        showToast('Semua section ditutup', 'success');
    });

    // --- FUNGSI HELPER ---
    function formatRupiah(angka, prefix = 'Rp ') {
        let number_string = Math.abs(angka).toString().replace(/[^,\d]/g, ''),
            split = number_string.split(','),
            sisa = split[0].length % 3,
            rupiah = split[0].substr(0, sisa),
            ribuan = split[0].substr(sisa).match(/\d{3}/gi);

        if (ribuan) {
            let separator = sisa ? '.' : '';
            rupiah += separator + ribuan.join('.');
        }
        rupiah = split[1] != undefined ? rupiah + ',' + split[1] : rupiah;
        
        let sign = angka < 0 ? '-' : '';
        return sign + prefix + rupiah.replace(',00', '');
    }

    function checkDisabled(cardElement, sisa) {
        const inputs = cardElement?.querySelectorAll('input');
        const buttons = cardElement?.querySelectorAll('button');
        
        if (!cardElement) return;
        
        if (sisa <= 0) {
            cardElement.classList.add('disabled');
            inputs?.forEach(input => input.disabled = true);
            buttons?.forEach(btn => btn.disabled = true);
        } else {
            cardElement.classList.remove('disabled');
            inputs?.forEach(input => input.disabled = false);
            document.querySelectorAll('.btn-aksi, #btn-darurat')?.forEach(btn => btn.disabled = false);
        }
    }

    function getBudgets() {
        const data = localStorage.getItem(BUDGET_KEY);
        const defaults = { ...DEFAULT_BUDGETS };
        if (data) {
            return { ...defaults, ...JSON.parse(data) };
        }
        return defaults;
    }

    function saveBudgets(budgets) {
        localStorage.setItem(BUDGET_KEY, JSON.stringify(budgets));
    }

    function getHistory() {
        const data = localStorage.getItem(HISTORY_KEY);
        return data ? JSON.parse(data) : [];
    }

    function saveTransaction(type, amount) {
        const history = getHistory();
        const newTransaction = {
            id: Date.now(),
            date: new Date().toISOString(),
            type: type,
            amount: amount
        };
        history.push(newTransaction);
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
    }

    function updateUI() {
        const budgets = getBudgets();
        sisaMakanEl.textContent = formatRupiah(budgets.makan);
        sisaJajan1El.textContent = formatRupiah(budgets.jajan1);
        sisaJajan2El.textContent = formatRupiah(budgets.jajan2);
        sisaBulananEl.textContent = formatRupiah(budgets.bulanan);
        sisaTabunganEl.textContent = formatRupiah(budgets.tabungan);
        totalTabunganEl.textContent = formatRupiah(budgets.totalTabungan);

        if (btnHabiskanMakan) btnHabiskanMakan.textContent = `Habiskan Sisa Budget (${formatRupiah(budgets.makan, '')})`;
        if (btnHabiskanJajan1) btnHabiskanJajan1.textContent = `Habiskan Sisa Budget (${formatRupiah(budgets.jajan1, '')})`;
        if (btnHabiskanJajan2) btnHabiskanJajan2.textContent = `Habiskan Sisa Budget (${formatRupiah(budgets.jajan2, '')})`;

        checkWarning(cardMakan, budgets.makan, DEFAULT_BUDGETS.makan);
        checkWarning(cardJajan1, budgets.jajan1, DEFAULT_BUDGETS.jajan1);
        checkWarning(cardJajan2, budgets.jajan2, DEFAULT_BUDGETS.jajan2);
        
        checkDisabled(cardMakan, budgets.makan);
        checkDisabled(cardJajan1, budgets.jajan1);
        checkDisabled(cardJajan2, budgets.jajan2);
    }
    
    function checkWarning(cardElement, sisa, total) {
        if (!cardElement) return;
        
        cardElement.classList.remove('warning', 'danger');
        if (sisa <= 0) cardElement.classList.add('danger');
        else if (sisa < total * 0.25) cardElement.classList.add('warning');
    }

    function displayCurrentDate() {
        const now = new Date();
        const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        currentDateEl.textContent = now.toLocaleDateString('id-ID', options);
    }

    function setupNavigation() {
        navDashboard.addEventListener('click', () => {
            pageDashboard.style.display = 'block';
            pageLaporan.style.display = 'none';
            navDashboard.classList.add('active');
            navLaporan.classList.remove('active');
        });

        navLaporan.addEventListener('click', () => {
            pageDashboard.style.display = 'none';
            pageLaporan.style.display = 'block';
            navDashboard.classList.remove('active');
            navLaporan.classList.add('active');
            renderLaporan();
        });
    }

    function getFriendlyTransactionType(type) {
        switch (type) {
            case 'makan': return 'Makan (Nugget)';
            case 'jajan1': return 'Jajan 1 (Selasa)';
            case 'jajan2': return 'Jajan 2 (Kamis)';
            case 'TRANSFER_TABUNGAN': return 'Pindah ke Mandiri';
            case 'RESET_MINGGUAN': return 'Reset Budget Mingguan';
            case 'RESET_TOTAL_TABUNGAN': return 'Reset Total Tabungan';
            case 'KEPERLUAN_MENDADAK': return 'Keperluan Mendadak';
            default: return type;
        }
    }

    function renderLaporan() {
        const history = getHistory().reverse();
        reportBodyEl.innerHTML = ''; 

        if (history.length === 0) {
            const row = reportBodyEl.insertRow();
            row.className = 'no-data-row';
            const cell = row.insertCell();
            cell.colSpan = 3;
            cell.textContent = 'Belum ada data transaksi.';
            return;
        }

        history.forEach(tx => {
            const row = reportBodyEl.insertRow();
            const cellType = row.insertCell();
            const cellDate = row.insertCell();
            const cellAmount = row.insertCell();

            const date = new Date(tx.date);
            const formattedDate = date.toLocaleString('id-ID', { 
                dateStyle: 'medium', 
                timeStyle: 'short', 
                hour12: false
            });
            
            cellType.textContent = getFriendlyTransactionType(tx.type);
            cellDate.textContent = formattedDate;

            let amountText = '';
            let amountClass = 'system';

            if (['makan', 'jajan1', 'jajan2', 'KEPERLUAN_MENDADAK'].includes(tx.type)) {
                amountText = `-${formatRupiah(tx.amount)}`;
                amountClass = 'expense';
            } else if (tx.type === 'TRANSFER_TABUNGAN') {
                amountText = `+${formatRupiah(tx.amount)}`;
                amountClass = 'transfer';
            } else {
                amountText = 'Aksi Sistem';
            }
            
            cellAmount.textContent = amountText;
            cellAmount.className = `report-amount ${amountClass}`;
        });
    }

    // --- FUNGSI AKSI (EVENT LISTENERS) ---

    function kurangiBudget(kategori, inputElement) {
        const budgets = getBudgets();
        let jumlah = parseFloat(inputElement.value);

        if (isNaN(jumlah) || jumlah <= 0) {
            alert("Masukkan jumlah yang valid.");
            return;
        }
        
        if (jumlah > budgets[kategori]) {
            alert(`Error: Pengeluaran (${formatRupiah(jumlah)}) melebihi sisa budget (${formatRupiah(budgets[kategori])}).`);
            inputElement.value = '';
            return;
        }

        budgets[kategori] -= jumlah;
        saveBudgets(budgets);
        updateUI();
        saveTransaction(kategori, jumlah);
        inputElement.value = '';
        showToast(`Berhasil mengurangi ${formatRupiah(jumlah)} dari ${getFriendlyTransactionType(kategori)}`, 'success');
    }

    // Listener tombol kurangi
    btnMakan?.addEventListener('click', () => kurangiBudget('makan', inputMakanEl));
    btnJajan1?.addEventListener('click', () => kurangiBudget('jajan1', inputJajan1El));
    btnJajan2?.addEventListener('click', () => kurangiBudget('jajan2', inputJajan2El));

    // Listener tombol habiskan
    function habiskanBudget(kategori, inputElement) {
        const sisa = getBudgets()[kategori];
        if (sisa <= 0) return;
        inputElement.value = sisa;
        kurangiBudget(kategori, inputElement);
    }
    btnHabiskanMakan?.addEventListener('click', () => habiskanBudget('makan', inputMakanEl));
    btnHabiskanJajan1?.addEventListener('click', () => habiskanBudget('jajan1', inputJajan1El));
    btnHabiskanJajan2?.addEventListener('click', () => habiskanBudget('jajan2', inputJajan2El));

    // Listener tombol transfer
    btnTransfer?.addEventListener('click', () => {
        const budgets = getBudgets();
        const tabunganMingguan = budgets.tabungan;
        if (tabunganMingguan <= 0) {
            alert("Tidak ada tabungan mingguan untuk dipindahkan.");
            return;
        }
        if (confirm(`Anda akan memindahkan ${formatRupiah(tabunganMingguan)} ke Mandiri?`)) {
            budgets.totalTabungan += tabunganMingguan;
            budgets.tabungan = 0;
            saveBudgets(budgets);
            saveTransaction('TRANSFER_TABUNGAN', tabunganMingguan);
            updateUI();
            showToast(`Berhasil memindahkan ${formatRupiah(tabunganMingguan)} ke tabungan Mandiri`, 'success');
        }
    });
    
    // Listener untuk tombol keperluan darurat
    btnDarurat?.addEventListener('click', () => {
        const budgets = getBudgets();
        let jumlah = parseFloat(inputDarurat.value);

        // Validasi
        if (isNaN(jumlah) || jumlah <= 0) {
            alert("Masukkan jumlah keperluan yang valid.");
            return;
        }
        
        if (jumlah > budgets.totalTabungan) {
            alert(`Error: Keperluan (${formatRupiah(jumlah)}) melebihi total tabungan Anda (${formatRupiah(budgets.totalTabungan)}).`);
            inputDarurat.value = '';
            return;
        }

        if (confirm(`Yakin mengambil ${formatRupiah(jumlah)} dari Total Tabungan Mandiri Anda?`)) {
            budgets.totalTabungan -= jumlah;
            saveBudgets(budgets);
            saveTransaction('KEPERLUAN_MENDADAK', jumlah);
            updateUI();
            inputDarurat.value = '';
            showToast(`Berhasil mengambil ${formatRupiah(jumlah)} untuk keperluan mendadak`, 'success');
        }
    });

    // Listener tombol reset mingguan
    btnReset?.addEventListener('click', () => {
        if (confirm("YAKIN? Ini akan MENGEMBALIKAN SEMUA budget mingguan ke awal.")) {
            const budgets = getBudgets();
            const totalTabunganTersimpan = budgets.totalTabungan;
            const budgetBaru = { ...DEFAULT_BUDGETS };
            budgetBaru.totalTabungan = totalTabunganTersimpan;
            saveBudgets(budgetBaru);
            saveTransaction('RESET_MINGGUAN', 0);
            updateUI();
            showToast('Budget mingguan telah di-reset!', 'success');
        }
    });

    // Listener tombol reset total tabungan
    btnResetTotal?.addEventListener('click', () => {
        if (confirm("PERINGATAN!! Yakin sekali? Ini akan MENGATUR ULANG TOTAL TABUNGAN Anda ke Rp 0.")) {
            const budgets = getBudgets();
            budgets.totalTabungan = 0;
            saveBudgets(budgets);
            saveTransaction('RESET_TOTAL_TABUNGAN', 0);
            updateUI();
            showToast('Total tabungan telah di-reset ke Rp 0', 'success');
        }
    });
    
    // Listener untuk tombol reset histori laporan
    btnResetLaporan?.addEventListener('click', () => {
        if (confirm("YAKIN? Ini akan MENGHAPUS SEMUA histori laporan Anda secara permanen.")) {
            localStorage.removeItem(HISTORY_KEY);
            renderLaporan();
            showToast('Histori laporan telah dikosongkan', 'success');
        }
    });

    // --- INISIALISASI BUDGET MANAGER ---
    displayCurrentDate();
    setupNavigation();
    updateUI();
    renderLaporan();
});