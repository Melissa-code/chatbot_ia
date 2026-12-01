/**
 * Chatbot AI : function called when the script is loaded in the page
 */
(function() {

  // ============================ data config ============================
  const COLOR_THEMES = {
    blue: {
      primary: '#007bff',
      background: '#f8f9fa',
      headerText: '#ffffff',
      messageBg: '#e8f2ff',
      userMessageBg: '#007bff',
      botMessageBg: '#ffffff',    
      botText: '#1f2937',
      border: '#3a70e6', 
      shadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      shadowLight: '0 2px 4px rgba(0, 0, 0, 0.05)',
    },
    red: {
      primary: '#dc3545',
      background: '#f8f9fa',
      messageBg: '#6c757d',
      userMessageBg: '#ff4d4d',
      botMessageBg: '#252e36',
      botText: '#ffffff',
      border: '#f54242',
      shadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      shadowLight: '0 2px 4px rgba(0, 0, 0, 0.05)',
    },
    dark: {
      primary: '#343a40',
      background: '#212529',
      messageBg: '#495057',
      userMessageBg: '#fd6d0d',
      botMessageBg: '#343a40',
      botText: '#ffffff',
      border: '#6c757d',
      shadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      shadowLight: '0 2px 4px rgba(0, 0, 0, 0.05)',
    },
  }; // fin COLOR_THEMES

  // unique session ID for the user
  const sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15); 

  // ============================== functions ==============================

  function getThemeColors() {
    const requestedTheme = document.currentScript?.getAttribute('theme') || 'blue';
    return COLOR_THEMES[requestedTheme] || COLOR_THEMES.blue;
  }

  function injectStyles(colors) {
    const styleEl = document.createElement('style');
    styleEl.textContent = `
      #chatbot-open-btn {
        position: fixed; bottom: 20px; right: 20px; width: 50px; height: 50px;
        border-radius: 50%; border: 2px solid ${colors.border}; background: ${colors.primary};
        box-shadow: ${colors.shadow}; cursor: pointer; font-size: 20px; z-index: 9999;
      }
      #chatbot-window {
        display: none; position: fixed; bottom: 80px; right: 20px; width: 320px; height: 420px;
        border: 2px solid ${colors.border}; background: ${colors.background}; box-shadow: ${colors.shadow};
        border-radius: 10px; flex-direction: column; overflow: hidden; z-index: 9999; font-family: sans-serif;
      }
      #chatbot-header {
        background: ${colors.primary}; color: ${colors.headerText}; padding: 12px;
        font-weight: bold; display: flex; justify-content: space-between; align-items: center;
      }
      #chatbot-close-btn { cursor: pointer; font-size: 18px; }
      #chatbot-messages {
        flex: 1; overflow-y: auto; padding: 10px; background: ${colors.messageBg};
        display: flex; flex-direction: column; gap: 8px;
      }
      .chat-msg-user {
        align-self: flex-end; background: ${colors.userMessageBg}; color: ${colors.headerText};
        padding: 6px 10px; border-radius: 8px; max-width: 80%; word-break: break-word;
      }
      .chat-msg-bot {
        align-self: flex-start; background: ${colors.botMessageBg}; color: ${colors.botText};
        padding: 6px 10px; border-radius: 8px; max-width: 80%; word-break: break-word;
      }
      #chatbot-input-container {
        display: flex; padding: 10px; background: ${colors.background};
        border-top: 1px solid ${colors.border}; gap: 5px;
      }
      #chatbot-input {
        flex: 1; padding: 6px; border: 1px solid ${colors.border}; border-radius: 5px; outline: none;
      }
      #chatbot-send-btn {
        padding: 6px 12px; border: 1px solid ${colors.border}; background: ${colors.primary}; 
        color: ${colors.headerText}; border-radius: 5px; cursor: pointer;
      }
    `;
    document.head.appendChild(styleEl);
  }

  function buildDOM() {
    // btn fot opening the chatbot window
    const openBtn = document.createElement('button');
    openBtn.id = 'chatbot-open-btn';
    openBtn.innerHTML = '💬';

    // chatbot window
    const windowEl = document.createElement('div');
    windowEl.id = 'chatbot-window';
    windowEl.innerHTML = `
      <div id="chatbot-header">
        <span>Chatbot AI</span>
        <span id="chatbot-close-btn">&times;</span>
      </div>
      <div id="chatbot-messages"></div>
      <div id="chatbot-input-container">
        <input type="text" id="chatbot-input" placeholder="Saisissez votre message..." />
        <button id="chatbot-send-btn">Envoyer</button>
      </div>
    `;

    document.body.appendChild(openBtn);
    document.body.appendChild(windowEl);

    return {
      openBtn,
      windowEl,
      closeBtn: windowEl.querySelector('#chatbot-close-btn'),
      messagesEl: windowEl.querySelector('#chatbot-messages'),
      inputEl: windowEl.querySelector('#chatbot-input'),
      sendBtn: windowEl.querySelector('#chatbot-send-btn'),
    };
  }

  function parseMarkdown(text) {
    if (!text) return '';

    if (typeof text !== 'string') {
      text = JSON.stringify(text); 
    }

    return text
      // sécurité (anti-XSS)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      // Gras : **texte**
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      // Italique : *texte*
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      // Code en ligne : `code`
      .replace(/`(.*?)`/g, '<code>$1</code>')
      // Puces : - item
      .replace(/^- (.*)$/gim, '• $1')
      // Retours à la ligne : \n -> <br>
      .replace(/\n/g, '<br>');
  }
  
  function addMessage(messagesContainer, text, sender = 'user') {
    if (sender === 'bot' && !text) {
      text = "Désolé, je n'ai pas compris votre question.";
    }
    
    const msg = document.createElement('div');
    msg.className = `chat-msg-${sender}`;

    if (sender === 'bot') {
      msg.innerHTML = parseMarkdown(text); // parse Markdown for bot messages
    } else {  
      msg.textContent = text; // sécurité anti-XSS
    }

    messagesContainer.appendChild(msg);
    messagesContainer.scrollTop = messagesContainer.scrollHeight; 
  }

  // Events: clicks, keydowns
  function bindEvents(elements, sessionId) {

    async function fetchAndCacheDoc() {
      let docContent = localStorage.getItem("Shopping documentation"); 

      if(!docContent) {
        const docRes = await fetch('http://localhost:3001/fetchDoc'); //server
        const docData = await docRes.json();
        docContent = docData.data;
        localStorage.setItem("Shopping documentation", docContent); 
      }
      return docContent;
    }
    
    async function sendMessage() {
      const userText = elements.inputEl.value.trim();
      if (!userText) return;

      addMessage(elements.messagesEl, userText, 'user');
      elements.inputEl.value = '';
      addMessage(elements.messagesEl, "J'ai bien reçu votre message. En cours de réflexion...", 'bot');

      // call to backend server Node.js (securite)
      try {
        const result = await fetch('http://localhost:3001/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: userText, sessionId }),
        });

        let data = await result.json(); 

        // Check if the bot wants to use the documentation tool
        if (data.reply && data.reply.tool === "documentation") {
          const docContent = await fetchAndCacheDoc(); // dans le cache

          // reponse documentation
          const secondResult = await fetch('http://localhost:3001/chat', {
            method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                message: userText,
                documentation: docContent, 
                sessionId 
              }),
            });
            data = await secondResult.json();
        }

        // Check if the bot wants to use the delivery tool
        

        if (elements.messagesEl.lastChild) {
          elements.messagesEl.lastChild.remove();
        }

        addMessage(elements.messagesEl, data.reply || 'Réponse indisponible.', 'bot');
        if (data.extra) {
          addMessage(elements.messagesEl, data.extra, 'bot');
        }

      } catch (error) {
        if (elements.messagesEl.lastChild) {
          elements.messagesEl.lastChild.remove();
        }
        
        console.error('Erreur client (fetch):', error.message);
        addMessage(elements.messagesEl, 'Désolé, impossible de contacter le serveur.', 'bot');
      }
    }

    // "envoyer" button click
    elements.sendBtn.addEventListener('click', (e) => {
      e.preventDefault();
      sendMessage();
    });

    // Enter key press in input field
    elements.inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault(); 
        sendMessage();
      }
    });

    // Open/close chatbot window via open btn (chatbot)
    elements.openBtn.addEventListener('click', () => {
      if (elements.windowEl.style.display === 'flex') {
        elements.windowEl.style.display = 'none';
      } else {
        elements.windowEl.style.display = 'flex';
      } 
    });

    elements.closeBtn.addEventListener('click', () => {
      elements.windowEl.style.display = 'none';
    });
  }

  // =========================== main =============================

  function initChatbot() {
    const colors = getThemeColors(); 
    injectStyles(colors);            
    const elements = buildDOM();     
    bindEvents(elements, sessionId);         
  }

  initChatbot();

})(); 