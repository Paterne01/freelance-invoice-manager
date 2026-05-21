const { createApp, ref, onMounted } = Vue;

createApp({
  setup() {
    const isAuthenticated = ref(false);
    const token = ref(localStorage.getItem('token') || '');
    const invoices = ref([]);
    const stats = ref({
      totalInvoices: 0,
      paidInvoices: 0,
      pendingInvoices: 0,
      totalAmount: 0
    });

    // Formulaires
    const showLogin = ref(false);
    const showRegister = ref(false);
    const showInvoiceForm = ref(false);
    const loginEmail = ref('');
    const loginPassword = ref('');
    const registerEmail = ref('');
    const registerPassword = ref('');

    // Facture actuelle
    const currentInvoice = ref({
      number: '',
      clientName: '',
      clientEmail: '',
      items: [{ description: '', quantity: 1, unitPrice: 0 }],
      dueDate: new Date().toISOString().split('T')[0]
    });

    // Vérification de l'authentification
    onMounted(() => {
      if (token.value) {
        isAuthenticated.value = true;
        fetchInvoices();
      }
    });

    // Fonctions d'authentification
    const login = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: loginEmail.value,
            password: loginPassword.value
          })
        });

        if (!response.ok) throw new Error('Identifiants invalides');

        const data = await response.json();
        token.value = data.token;
        localStorage.setItem('token', data.token);
        isAuthenticated.value = true;
        showLogin.value = false;
        fetchInvoices();
      } catch (error) {
        alert(error.message);
      }
    };

    const register = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: registerEmail.value,
            password: registerPassword.value
          })
        });

        if (!response.ok) throw new Error('Erreur lors de l\'inscription');

        alert('Inscription réussie! Veuillez vous connecter.');
        showRegister.value = false;
        showLogin.value = true;
      } catch (error) {
        alert(error.message);
      }
    };

    const logout = () => {
      token.value = '';
      localStorage.removeItem('token');
      isAuthenticated.value = false;
      invoices.value = [];
      stats.value = {
        totalInvoices: 0,
        paidInvoices: 0,
        pendingInvoices: 0,
        totalAmount: 0
      };
    };

    // Gestion des factures
    const fetchInvoices = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/invoices', {
          headers: { 'Authorization': `Bearer ${token.value}` }
        });

        if (!response.ok) throw new Error('Erreur lors de la récupération des factures');

        invoices.value = await response.json();
        calculateStats();
      } catch (error) {
        console.error(error);
      }
    };

    const calculateStats = () => {
      stats.value.totalInvoices = invoices.value.length;
      stats.value.paidInvoices = invoices.value.filter(i => i.status === 'paid').length;
      stats.value.pendingInvoices = invoices.value.filter(i => i.status === 'sent' || i.status === 'draft').length;
      stats.value.totalAmount = invoices.value.reduce((sum, invoice) => sum + invoice.totalAmount, 0);
    };

    const saveInvoice = async () => {
      try {
        const method = currentInvoice.value._id ? 'PUT' : 'POST';
        const url = currentInvoice.value._id 
          ? `http://localhost:3000/api/invoices/${currentInvoice.value._id}`
          : 'http://localhost:3000/api/invoices';

        const response = await fetch(url, {
          method,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token.value}`
          },
          body: JSON.stringify(currentInvoice.value)
        });

        if (!response.ok) throw new Error('Erreur lors de l\'enregistrement de la facture');

        const invoice = await response.json();
        if (!currentInvoice.value._id) {
          invoices.value.push(invoice);
        } else {
          const index = invoices.value.findIndex(i => i._id === invoice._id);
          if (index !== -1) invoices.value[index] = invoice;
        }
        calculateStats();
        showInvoiceForm.value = false;
        resetInvoiceForm();
      } catch (error) {
        console.error(error);
      }
    };

    const editInvoice = (invoice) => {
      currentInvoice.value = { ...invoice };
      showInvoiceForm.value = true;
    };

    const deleteInvoice = async (id) => {
      if (!confirm('Voulez-vous vraiment supprimer cette facture?')) return;

      try {
        const response = await fetch(`http://localhost:3000/api/invoices/${id}`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token.value}` }
        });

        if (!response.ok) throw new Error('Erreur lors de la suppression de la facture');

        invoices.value = invoices.value.filter(i => i._id !== id);
        calculateStats();
      } catch (error) {
        console.error(error);
      }
    };

    const addItem = () => {
      currentInvoice.value.items.push({ description: '', quantity: 1, unitPrice: 0 });
    };

    const removeItem = (index) => {
      currentInvoice.value.items.splice(index, 1);
    };

    const resetInvoiceForm = () => {
      currentInvoice.value = {
        number: '',
        clientName: '',
        clientEmail: '',
        items: [{ description: '', quantity: 1, unitPrice: 0 }],
        dueDate: new Date().toISOString().split('T')[0]
      };
    };

    return {
      isAuthenticated,
      token,
      invoices,
      stats,
      showLogin,
      showRegister,
      showInvoiceForm,
      loginEmail,
      loginPassword,
      registerEmail,
      registerPassword,
      currentInvoice,
      login,
      register,
      logout,
      fetchInvoices,
      saveInvoice,
      editInvoice,
      deleteInvoice,
      addItem,
      removeItem
    };
  }
}).mount('#app');