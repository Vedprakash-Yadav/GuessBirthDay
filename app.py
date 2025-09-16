from flask import Flask, render_template, request, redirect, url_for
from model import db, Game
import uuid, random

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///database.db"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)

# Initialize DB
with app.app_context():
    db.create_all()

@app.route("/", methods=["GET", "POST"])
def index():
    if request.method == "POST":
        birthday = request.form["birthday"]
        secret = request.form["secret"]
        max_tries = int(request.form["max_tries"])

        game_id = str(uuid.uuid4())
        game = Game(id=game_id, birthday=birthday, secret=secret, max_tries=max_tries)
        db.session.add(game)
        db.session.commit()

        link = request.url_root + "play/" + game_id
        return render_template("index.html", link=link)

    return render_template("index.html", link=None)

@app.route('/play/<game_id>', methods=['GET', 'POST'])
def play(game_id):
    game = Game.query.get(game_id)
    if not game:
        return "Invalid Link!"

    if request.method == 'POST':
        mode = request.form.get('mode')

        if mode == 'sender':
            attempts = game.max_tries  # ✅ fix here
            return render_template('play.html', game=game, attempts=attempts)

        elif mode == 'scratch':
            attempts = int(request.form.get('attempts'))
            return render_template('play.html', game=game, attempts=attempts)

    # First visit: show mode buttons
    return render_template('play.html', game=game, attempts=None)


@app.route("/guess/<game_id>", methods=["POST"])
def guess(game_id):
    game = Game.query.get(game_id)
    if not game:
        return "Invalid game!"

    guess_date = request.form["guess"]
    attempts_left = int(request.form["attempts_left"])

    if guess_date == game.birthday:
        return render_template("result.html", success=True, secret=game.secret)
    else:
        attempts_left -= 1
        if attempts_left <= 0:
            return render_template("result.html", success=False, secret=None)
        else:
            return render_template("play.html", game=game, attempts=attempts_left, msg="❌ Wrong! Try again.")
        
if __name__ == '__main__':
    app.run(debug=True)
