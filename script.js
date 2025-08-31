// script.js
        document.addEventListener('DOMContentLoaded', function() {
            // Elementos do DOM
            const clientNameInput = document.getElementById('clientName');
            const clientPhoneInput = document.getElementById('clientPhone');
            const originAddressInput = document.getElementById('originAddress');
            const destinationAddressInput = document.getElementById('destinationAddress');
            const moveDateInput = document.getElementById('moveDate');
            const moveTimeSelect = document.getElementById('moveTime');
            
            const itemNameInput = document.getElementById('itemName');
            const itemQuantityInput = document.getElementById('itemQuantity');
            const itemCategorySelect = document.getElementById('itemCategory');
            const itemObservationsInput = document.getElementById('itemObservations');
            const addItemBtn = document.getElementById('addItemBtn');
            const clearListBtn = document.getElementById('clearListBtn');
            const sendWhatsAppBtn = document.getElementById('sendWhatsAppBtn');
            const itemsContainer = document.getElementById('itemsContainer');
            const emptyListMessage = document.getElementById('emptyListMessage');
            
            // Definir data mínima como hoje
            const today = new Date();
            const yyyy = today.getFullYear();
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const dd = String(today.getDate()).padStart(2, '0');
            moveDateInput.min = `${yyyy}-${mm}-${dd}`;
            
            // Array para armazenar os itens
            let movingItems = [];
            
            // Carregar dados do localStorage, se existirem
            if (localStorage.getItem('clientData')) {
                const clientData = JSON.parse(localStorage.getItem('clientData'));
                clientNameInput.value = clientData.name || '';
                clientPhoneInput.value = clientData.phone || '';
                originAddressInput.value = clientData.origin || '';
                destinationAddressInput.value = clientData.destination || '';
                moveDateInput.value = clientData.date || '';
                moveTimeSelect.value = clientData.time || '';
            }
            
            if (localStorage.getItem('movingItems')) {
                movingItems = JSON.parse(localStorage.getItem('movingItems'));
                renderItems();
            }
            
            // Salvar dados do cliente quando alterados
            function saveClientData() {
                const clientData = {
                    name: clientNameInput.value,
                    phone: clientPhoneInput.value,
                    origin: originAddressInput.value,
                    destination: destinationAddressInput.value,
                    date: moveDateInput.value,
                    time: moveTimeSelect.value
                };
                localStorage.setItem('clientData', JSON.stringify(clientData));
            }
            
            clientNameInput.addEventListener('input', saveClientData);
            clientPhoneInput.addEventListener('input', saveClientData);
            originAddressInput.addEventListener('input', saveClientData);
            destinationAddressInput.addEventListener('input', saveClientData);
            moveDateInput.addEventListener('input', saveClientData);
            moveTimeSelect.addEventListener('change', saveClientData);
            
            // Função para adicionar um item à lista
            addItemBtn.addEventListener('click', function() {
                const name = itemNameInput.value.trim();
                const quantity = parseInt(itemQuantityInput.value);
                const category = itemCategorySelect.value;
                const observations = itemObservationsInput.value.trim();
                
                if (name === '') {
                    alert('Por favor, informe o nome do item.');
                    return;
                }
                
                if (isNaN(quantity) || quantity < 1) {
                    alert('Por favor, informe uma quantidade válida.');
                    return;
                }
                
                // Adicionar item ao array
                movingItems.push({
                    name,
                    quantity,
                    category,
                    observations
                });
                
                // Salvar no localStorage
                localStorage.setItem('movingItems', JSON.stringify(movingItems));
                
                // Atualizar a exibição
                renderItems();
                
                // Limpar os campos do formulário
                itemNameInput.value = '';
                itemQuantityInput.value = '1';
                itemCategorySelect.value = 'Móveis';
                itemObservationsInput.value = '';
                
                // Focar no campo de nome
                itemNameInput.focus();
            });
            
            // Função para renderizar os itens na tela
            function renderItems() {
                if (movingItems.length === 0) {
                    itemsContainer.innerHTML = '<p id="emptyListMessage">Sua lista está vazia. Adicione itens para começar.</p>';
                    return;
                }
                
                let itemsHTML = '';
                movingItems.forEach((item, index) => {
                    itemsHTML += `
                        <div class="item">
                            <div class="item-info">
                                <div class="item-name">${item.name}</div>
                                <div class="item-details">
                                    Quantidade: ${item.quantity} | Categoria: ${item.category}
                                    ${item.observations ? `| Observações: ${item.observations}` : ''}
                                </div>
                            </div>
                            <button class="remove-btn" data-index="${index}">Remover</button>
                        </div>
                    `;
                });
                
                itemsContainer.innerHTML = itemsHTML;
                
                // Adicionar event listeners aos botões de remover
                document.querySelectorAll('.remove-btn').forEach(button => {
                    button.addEventListener('click', function() {
                        const index = parseInt(this.getAttribute('data-index'));
                        removeItem(index);
                    });
                });
            }
            
            // Função para remover um item
            function removeItem(index) {
                movingItems.splice(index, 1);
                localStorage.setItem('movingItems', JSON.stringify(movingItems));
                renderItems();
            }
            
            // Limpar a lista
            clearListBtn.addEventListener('click', function() {
                if (confirm('Tem certeza que deseja limpar toda a lista?')) {
                    movingItems = [];
                    localStorage.removeItem('movingItems');
                    renderItems();
                }
            });
            
            // Enviar para o WhatsApp
            sendWhatsAppBtn.addEventListener('click', function() {
                // Validar dados do cliente
                if (!clientNameInput.value.trim()) {
                    alert('Por favor, informe seu nome.');
                    clientNameInput.focus();
                    return;
                }
                
                if (!clientPhoneInput.value.trim()) {
                    alert('Por favor, informe seu WhatsApp.');
                    clientPhoneInput.focus();
                    return;
                }
                
                if (!originAddressInput.value.trim()) {
                    alert('Por favor, informe o endereço de origem.');
                    originAddressInput.focus();
                    return;
                }
                
                if (!destinationAddressInput.value.trim()) {
                    alert('Por favor, informe o endereço de destino.');
                    destinationAddressInput.focus();
                    return;
                }
                
                if (movingItems.length === 0) {
                    alert('Adicione pelo menos um item à lista antes de enviar.');
                    return;
                }
                
                // Criar mensagem para WhatsApp
                let message = `Olá! Gostaria de solicitar um orçamento para mudança.\n\n`;
                message += `*Dados Pessoais:*\n`;
                message += `Nome: ${clientNameInput.value}\n`;
                message += `WhatsApp: ${clientPhoneInput.value}\n\n`;
                
                message += `*Endereços:*\n`;
                message += `Origem: ${originAddressInput.value}\n`;
                message += `Destino: ${destinationAddressInput.value}\n\n`;
                
                if (moveDateInput.value) {
                    message += `Data preferencial: ${moveDateInput.value}\n`;
                }
                
                if (moveTimeSelect.value) {
                    message += `Período: ${moveTimeSelect.value}\n`;
                }
                
                message += `\n*Itens para mudança:*\n\n`;
                
                // Agrupar itens por categoria
                const itemsByCategory = {};
                movingItems.forEach(item => {
                    if (!itemsByCategory[item.category]) {
                        itemsByCategory[item.category] = [];
                    }
                    itemsByCategory[item.category].push(item);
                });
                
                // Formatar mensagem por categorias
                for (const category in itemsByCategory) {
                    message += `*${category}:*\n`;
                    itemsByCategory[category].forEach(item => {
                        message += `• ${item.quantity}x ${item.name}`;
                        if (item.observations) {
                            message += ` (${item.observations})`;
                        }
                        message += '\n';
                    });
                    message += '\n';
                }
                
                message += '\nAguardo o orçamento. Obrigado!';
                
                // Codificar a mensagem para URL
                const encodedMessage = encodeURIComponent(message);
                
                // Número de telefone (substitua pelo número real)
                const phoneNumber = '5561996500782'; // Exemplo: (61) 99999-9999
                
                // Redirecionar para WhatsApp
                window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
            });
        });
//     </script>