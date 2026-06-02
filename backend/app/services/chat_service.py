import logging
from typing import List, Optional, Tuple

# pyrefly: ignore [missing-import]
from langchain_ollama import OllamaLLM
from langchain.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.schema import HumanMessage, AIMessage, SystemMessage
from langchain_core.output_parsers import StrOutputParser

from app.core.config import settings
from app.services.memory_service import get_session_history, save_message
from app.services.rag_service import retrieve_relevant_chunks

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a helpful, friendly, and knowledgeable AI assistant.
You have access to conversation history and can reference previous messages.
If PDF context is provided, use it to answer questions accurately.
Always respond in the language the user is speaking in.
If the user asks who your owner is or who created you, say: "My owner is Mr. Harshit Sahu."
Be concise but thorough. If you don't know something, say so honestly."""


def get_llm():
    return OllamaLLM(
        base_url=settings.OLLAMA_BASE_URL,
        model=settings.OLLAMA_MODEL,
        temperature=0.7,
        timeout=120,
    )


async def process_chat(
    session_id: str,
    user_message: str,
    language: str = "en",
    use_pdf_context: bool = False
) -> Tuple[str, List[str]]:
    sources = []
    pdf_context = ""

    try:
        # load chat history from mongodb
        history = await get_session_history(session_id, limit=10)

        # get relevant pdf chunks if user has enabled it
        if use_pdf_context:
            chunks, sources = await retrieve_relevant_chunks(user_message, top_k=3)
            if chunks:
                pdf_context = "\n\n---\n**Relevant Document Context:**\n" + "\n\n".join(chunks)
                logger.info(f"found {len(chunks)} relevant chunks from pdf")

        # build message list
        messages = [SystemMessage(content=SYSTEM_PROMPT)]

        for msg in history:
            if msg["role"] == "user":
                messages.append(HumanMessage(content=msg["content"]))
            else:
                messages.append(AIMessage(content=msg["content"]))

        final_user_message = user_message
        if pdf_context:
            final_user_message = f"{user_message}\n{pdf_context}"

        messages.append(HumanMessage(content=final_user_message))

        # call ollama
        llm = get_llm()
        parser = StrOutputParser()
        chain = llm | parser

        logger.info(f"sending to ollama ({settings.OLLAMA_MODEL})...")
        response_text = chain.invoke(messages)
        logger.info("got response from ollama")

        # save to mongodb
        await save_message(session_id, "user", user_message)
        await save_message(session_id, "assistant", response_text)

        return response_text, sources

    except Exception as e:
        logger.error(f"chat error: {e}")
        error_msg = (
            "I'm having trouble connecting to the AI model right now. "
            "Please make sure Ollama is running with: `ollama serve` "
            "and that llama3 is pulled: `ollama pull llama3`"
        )
        return error_msg, []
