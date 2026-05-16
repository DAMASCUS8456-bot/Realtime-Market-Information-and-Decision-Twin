import os
import psycopg2
from psycopg2 import sql
from dotenv import load_dotenv

# Use the credentials provided by the user
DB_USER = "postgres"
DB_PASSWORD = "tsunamihonda_123@"
DB_HOST = "localhost"
DB_PORT = "5432"

def setup_database():
    try:
        # Connect to default 'postgres' database to create the new one
        conn = psycopg2.connect(
            dbname="postgres",
            user=DB_USER,
            password=DB_PASSWORD,
            host=DB_HOST,
            port=DB_PORT
        )
        conn.autocommit = True
        cur = conn.cursor()
        
        # Check if rmidt_db exists
        cur.execute("SELECT 1 FROM pg_catalog.pg_database WHERE datname = 'rmidt_db'")
        exists = cur.fetchone()
        
        if not exists:
            print("Creating database 'rmidt_db'...")
            cur.execute(sql.SQL("CREATE DATABASE {}").format(sql.Identifier("rmidt_db")))
            print("Database 'rmidt_db' created successfully.")
        else:
            print("Database 'rmidt_db' already exists.")
            
        cur.close()
        conn.close()
        
        # Now update .env file
        env_path = "d:/economy/.env"
        with open(env_path, 'r') as f:
            lines = f.readlines()
            
        with open(env_path, 'w', encoding='utf-8') as f:
            for line in lines:
                if line.startswith("DATABASE_URL="):
                    f.write(f"DATABASE_URL=postgresql://{DB_USER}:{DB_PASSWORD}@{DB_HOST}:{DB_PORT}/rmidt_db\n")
                elif line.startswith("DB_USER="):
                    f.write(f"DB_USER={DB_USER}\n")
                elif line.startswith("DB_PASSWORD="):
                    f.write(f"DB_PASSWORD={DB_PASSWORD}\n")
                elif line.startswith("DB_NAME="):
                    f.write(f"DB_NAME=rmidt_db\n")
                else:
                    f.write(line)
        
        print(".env file updated with new credentials.")
        return True
    except Exception as e:
        print(f"Error during setup: {str(e)}")
        return False

if __name__ == "__main__":
    setup_database()
