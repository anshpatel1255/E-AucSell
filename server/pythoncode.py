from flask import Flask, jsonify
from flask_cors import CORS
import speech_recognition as sr

app = Flask(__name__)
CORS(app)

recognizer = sr.Recognizer()

@app.route("/listen", methods=["GET"])
def listen():

    try:
        with sr.Microphone() as source:
            print("[Voice] Listening...")

            recognizer.adjust_for_ambient_noise(source, duration=1)

            audio = recognizer.listen(
                source,
                timeout=5,
                phrase_time_limit=5
            )

        print("[Voice] Recognizing...")

        text = recognizer.recognize_google(audio)

        print("[Voice] You said:", text)

        return jsonify({
            "success": True,
            "text": text.lower()
        })

    except sr.WaitTimeoutError:
        print("[Voice] No speech detected.")

        return jsonify({
            "success": False,
            "text": "",
            "message": "No speech detected"
        })

    except sr.UnknownValueError:
        print("[Voice] Could not understand.")

        return jsonify({
            "success": False,
            "text": "",
            "message": "Could not understand"
        })

    except Exception as e:
        print("[Voice] Error:", e)

        return jsonify({
            "success": False,
            "error": str(e)
        })


        
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)