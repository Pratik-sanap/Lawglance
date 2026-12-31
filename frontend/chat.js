document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('chat-form');
  const questionInput = document.getElementById('chat-question');
  const sendButton = document.getElementById('send-question');
  const newChatButton = document.getElementById('new-chat');
  const transcript = document.getElementById('chat-transcript');
  const status = document.getElementById('chat-status');
  let requestInProgress = false;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const question = questionInput.value.trim();
    if (!question || requestInProgress) return;

    questionInput.value = '';
    await sendQuestion(question, true);
  });

  newChatButton.addEventListener('click', () => {
    if (requestInProgress) return;
    resetConversation();
  });

  transcript.addEventListener('click', (event) => {
    const promptButton = event.target instanceof Element
      ? event.target.closest('[data-prompt]')
      : null;
    const retryButton = event.target instanceof Element
      ? event.target.closest('[data-retry-question]')
      : null;

    if (promptButton) {
      const question = promptButton.dataset.prompt;
      questionInput.value = question;
      questionInput.focus();
    } else if (retryButton && !requestInProgress) {
      sendQuestion(
        retryButton.dataset.retryQuestion,
        false,
        retryButton.closest('.chat-message')
      );
    }
  });

  function appendUserMessage(question) {
    const message = document.createElement('article');
    message.className = 'chat-message chat-message-user';

    const label = document.createElement('p');
    label.className = 'chat-message-label';
    label.textContent = 'You';

    const content = document.createElement('p');
    content.className = 'chat-message-content';
    content.textContent = question;

    message.append(label, content);
    transcript.append(message);
    scrollToLatest();
  }

  function createAssistantMessage() {
    const message = document.createElement('article');
    message.className = 'chat-message chat-message-assistant';

    const label = document.createElement('p');
    label.className = 'chat-message-label';
    label.textContent = 'LawGlance Assistant · FAKE / DEMO';

    message.append(label);
    return message;
  }

  function appendAssistantResponse(response, placeholder) {
    const message = createAssistantMessage();

    const statusLabel = document.createElement('p');
    statusLabel.className = 'chat-response-status';
    statusLabel.textContent = `Status: ${response.status.replaceAll('_', ' ')}`;

    const content = document.createElement('p');
    content.className = 'chat-message-content';
    content.textContent = response.answer;
    message.append(statusLabel, content);

    if (response.citations.length) {
      const citations = document.createElement('section');
      citations.className = 'chat-citations';

      const heading = document.createElement('h3');
      heading.textContent = 'FAKE / DEMO citations';
      citations.append(heading);

      response.citations.forEach((citation) => {
        const item = document.createElement('article');
        item.className = 'chat-citation';

        const title = document.createElement('strong');
        title.textContent = citation.title;

        const section = document.createElement('p');
        section.textContent = citation.section;

        const passage = document.createElement('p');
        passage.textContent = citation.passage;

        item.append(title, section, passage);
        citations.append(item);
      });
      message.append(citations);
    }

    placeholder.replaceWith(message);
    scrollToLatest();
  }

  function appendLoadingMessage(replaceTarget) {
    const message = createAssistantMessage();
    message.classList.add('chat-message-loading');

    const content = document.createElement('p');
    content.className = 'chat-message-content';
    content.textContent = 'Sending your question…';

    message.append(content);
    if (replaceTarget) replaceTarget.replaceWith(message);
    else transcript.append(message);
    scrollToLatest();
    return message;
  }

  function appendErrorMessage(question, error, placeholder) {
    const message = createAssistantMessage();
    message.classList.add('chat-message-error');
    message.setAttribute('role', 'alert');

    const content = document.createElement('p');
    content.className = 'chat-message-content';
    content.textContent = `Could not get a response: ${error.message}`;

    const retry = document.createElement('button');
    retry.className = 'btn btn-outline btn-sm';
    retry.type = 'button';
    retry.dataset.retryQuestion = question;
    retry.textContent = 'Try again';

    message.append(content, retry);
    placeholder.replaceWith(message);
    scrollToLatest();
  }

  async function sendQuestion(question, includeUserMessage, replaceTarget = null) {
    requestInProgress = true;
    sendButton.disabled = true;
    newChatButton.disabled = true;
    questionInput.disabled = true;
    status.textContent = 'Waiting for the FAKE / DEMO API…';

    if (document.getElementById('chat-empty')) {
      document.getElementById('chat-empty').remove();
    }
    if (includeUserMessage) appendUserMessage(question);
    const loadingMessage = appendLoadingMessage(replaceTarget);

    try {
      const response = await window.LawGlanceApi.askAssistant(question);
      appendAssistantResponse(response, loadingMessage);
      status.textContent = 'Demo response received. It is not legal information or advice.';
    } catch (error) {
      appendErrorMessage(question, error, loadingMessage);
      status.textContent = 'The request failed. You can retry it.';
    } finally {
      requestInProgress = false;
      sendButton.disabled = false;
      newChatButton.disabled = false;
      questionInput.disabled = false;
      questionInput.focus();
    }
  }

  function resetConversation() {
    transcript.innerHTML = '';
    const emptyState = document.createElement('div');
    emptyState.className = 'chat-empty';
    emptyState.id = 'chat-empty';
    emptyState.innerHTML = `
      <h2>Start with a demo prompt</h2>
      <p>The mock API returns a labelled placeholder response for every question.</p>
      <div class="chat-prompt-list">
        <button class="chip" type="button" data-prompt="What can this demo do?">What can this demo do?</button>
        <button class="chip" type="button" data-prompt="Show me a sample response.">Show me a sample response.</button>
      </div>
    `;
    transcript.append(emptyState);
    status.textContent = 'Demo only. Do not rely on this response for legal decisions.';
    questionInput.value = '';
    questionInput.focus();
  }

  function scrollToLatest() {
    transcript.scrollTop = transcript.scrollHeight;
  }
});
