import React, { useState } from "react";
import style from "./CreateUrlPage.module.css";
import api from "../../lib/axios";
import { toast } from "react-toastify";
import Loader from "../../components/Loader/Loader";
import { useNavigate } from "react-router-dom";

const CreateUrlPage = () => {
  const navigate = useNavigate();
  const [isCustomShortcode, setIsCustomShortcode] = useState(false);
  const [isPasswordProtected, setIsPasswordProtected] = useState(false);
  const [isloading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    originalUrl: "",
    shortcode: "",
    title: "",
    isProtected: false,
    password: "",
  });

  const handleCustomShortcodeToggle = () => {
    setIsCustomShortcode((prev) => !prev);
  };

  const handlePasswordProtectionToggle = () => {
    setIsPasswordProtected((prev) => !prev);
  };

  const handleInputChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCreateShortUrlSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      originalUrl: formData.originalUrl,
      title: formData.title,
    };

    if (isCustomShortcode && formData.shortcode.trim()) {
      payload.shortcode = formData.shortcode.trim();
    }

    if (isPasswordProtected && formData.password) {
      if (formData.password.length !== 8) {
        return toast.error("password must be 8 character");
      }
      payload.isProtected = true;
      payload.password = formData.password;
    }

    setLoading(true);

    try {
      const res = await api.post("/url/shorten", payload);
      toast.success(res.data?.message || "URL shortened successfully");
      setFormData({
        originalUrl: "",
        shortcode: "",
        title: "",
        isProtected: false,
        password: "",
      });
      setIsCustomShortcode(false);
      setIsPasswordProtected(false);
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={style.BigContainer}>
      <div className={style.Container}>
        <div className={style.textcontainer}>
          <h3 className={style.textcontainerh1}>
            Create New <span className={style.Account}>Short URL</span>
          </h3>

          <div className={style.message}>
            <form className={style.Form} onSubmit={handleCreateShortUrlSubmit}>
              <p>Shorten your links and share them effortlessly</p>

              <div className={style.InputField}>
                <label>Original URL</label>
                <input
                  className={style.FormInput}
                  name="originalUrl"
                  type="text"
                  placeholder="https://example.com/very/long/link"
                  required
                  value={formData.originalUrl}
                  onChange={handleInputChange}
                />
              </div>

              <div className={style.InputField}>
                <label>Link Title</label>
                <input
                  className={style.FormInput}
                  name="title"
                  type="text"
                  placeholder="My awesome link"
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className={style.checkeBoxContainer}>
                <label>Create a custom shortcode?</label>
                <input
                  className={style.checkBoxInput}
                  type="checkbox"
                  checked={isCustomShortcode}
                  onChange={handleCustomShortcodeToggle}
                />
              </div>

              {isCustomShortcode && (
                <div className={style.InputField}>
                  <label>Custom Alias</label>
                  <input
                    type="text"
                    name="shortcode"
                    className={style.FormInput}
                    placeholder="my-custom-alias"
                    onChange={handleInputChange}
                    required
                    value={formData.shortcode}
                  />
                </div>
              )}

              <div className={style.checkeBoxContainer}>
                <label>Password protect this URL?</label>
                <input
                  className={style.checkBoxInput}
                  type="checkbox"
                  checked={isPasswordProtected}
                  onChange={handlePasswordProtectionToggle}
                />
              </div>

              {isPasswordProtected && (
                <div className={style.InputField}>
                  <label>Password Protection</label>
                  <input
                    type="password"
                    className={style.FormInput}
                    name="password"
                    placeholder="8 character password"
                    onChange={handleInputChange}
                    required
                    value={formData.password}
                  />
                </div>
              )}

              <button type="submit" className={style.btn} disabled={isloading}>
                Shorten URL
              </button>
            </form>

            {isloading && (
              <div className={style.loaderOverlay}>
                <Loader />
              </div>
            )}

            <p className={style.backToLogin} onClick={() => navigate(-1)}>
              Back
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateUrlPage;