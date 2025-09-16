from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class Game(db.Model):
    id = db.Column(db.String, primary_key=True)
    birthday = db.Column(db.String, nullable=False)
    secret = db.Column(db.String, nullable=False)
    max_tries = db.Column(db.Integer, nullable=False)
