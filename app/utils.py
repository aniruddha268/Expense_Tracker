from passlib.hash import pbkdf2_sha256

def hash_password(password: str):
    hashed_password = pbkdf2_sha256.hash(password)
    return hashed_password

def verify_password(password:str, hash):
    return pbkdf2_sha256.verify(password, hash)