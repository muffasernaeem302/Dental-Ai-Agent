import asyncio
from database import reset_db, init_db
from seed import seed

async def test():
    await reset_db()
    print("DB reset OK")
    await seed()
    print("Seed OK")

asyncio.run(test())