
export const PYTHON_BACKEND_CODE = `
import asyncio
import json
import logging
import time
from telethon import TelegramClient, events
from aiohttp import ClientSession, web
import websockets

# --- CONFIGURATION ---
TELEGRAM_API_ID = 'YOUR_API_ID'
TELEGRAM_API_HASH = 'YOUR_API_HASH'
TREE_NEWS_CHANNEL = 'tree_news'
WHALE_ALERT_API_KEY = 'YOUR_WHALE_ALERT_KEY'
WHALE_THRESHOLD = 500_000_000  # $500M USD

# Setup logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger("CryptoFlash")

class CryptoFlashSystem:
    def __init__(self):
        self.clients = []
        self.msg_queue = asyncio.Queue()

    async def start_binance_monitor(self):
        """
        Binance Announcement Monitor (Simulated High-Speed WebSocket)
        In 2025, Binance provides a specialized low-latency stream for announcements.
        """
        uri = "wss://announcement.binance.com/ws"
        logger.info("Connecting to Binance Announcement WebSocket...")
        while True:
            try:
                async with websockets.connect(uri) as ws:
                    while True:
                        msg = await ws.recv()
                        data = json.loads(msg)
                        await self.msg_queue.put({
                            "source": "BINANCE",
                            "title": data.get("title"),
                            "content": data.get("content"),
                            "is_urgent": True
                        })
            except Exception as e:
                logger.error(f"Binance WS Error: {e}")
                await asyncio.sleep(1)

    async def start_tree_news_monitor(self):
        """
        Tree News Monitor via Telethon (Telegram Client)
        Fastest zero-cost way to get flash news.
        """
        client = TelegramClient('flash_session', TELEGRAM_API_ID, TELEGRAM_API_HASH)
        await client.start()
        logger.info("Telethon Client Started. Listening to Tree News...")

        @client.on(events.NewMessage(chats=TREE_NEWS_CHANNEL))
        async def handler(event):
            logger.info("Flash news received from Tree News!")
            await self.msg_queue.put({
                "source": "TREE_NEWS",
                "content": event.raw_text,
                "is_urgent": "BREAKING" in event.raw_text.upper()
            })
        
        await client.run_until_disconnected()

    async def start_whale_alert_monitor(self):
        """
        Whale Alert Monitor via REST API (Polling every 1 min to save API limit)
        Filter for > $500M USD.
        """
        url = f"https://api.whale-alert.io/v1/transactions?min_value={WHALE_THRESHOLD}&api_key={WHALE_ALERT_API_KEY}"
        async with ClientSession() as session:
            while True:
                try:
                    async with session.get(url) as resp:
                        data = await resp.json()
                        if data.get('result') == 'success':
                            for tx in data.get('transactions', []):
                                if tx['amount_usd'] >= WHALE_THRESHOLD:
                                    await self.msg_queue.put({
                                        "source": "WHALE_ALERT",
                                        "content": f"🚨 HUGE WHALE MOVE: {tx['amount_usd']:,.0f} USD of {tx['symbol']} moved!",
                                        "metadata": tx
                                    })
                except Exception as e:
                    logger.error(f"Whale Alert Error: {e}")
                await asyncio.sleep(60)

    async def dashboard_broadcaster(self):
        """Broadcasts messages to the frontend visualization."""
        while True:
            msg = await self.msg_queue.get()
            print(f">>> [BROADCAST] {msg['source']}: {msg.get('title') or msg['content'][:50]}...")
            self.msg_queue.task_done()

async def main():
    system = CryptoFlashSystem()
    await asyncio.gather(
        system.start_binance_monitor(),
        system.start_tree_news_monitor(),
        system.start_whale_alert_monitor(),
        system.dashboard_broadcaster()
    )

if __name__ == "__main__":
    asyncio.run(main())
`;
