import asyncio
from seed import seed

async def test():
    await seed()
    print("Seed OK")

asyncio.run(test())