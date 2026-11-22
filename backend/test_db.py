import asyncio
from database import init_db

async def test():
    await init_db()
    print("DB init OK")

asyncio.run(test())