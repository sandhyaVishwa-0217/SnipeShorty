import React, { useEffect, useState } from "react";
import style from "./EditUrlPage.module.css";
import api from "../../lib/axios";
import { toast } from "react-toastify";
import Loader from "../../components/Loader/Loader";
import { useNavigate, useParams } from "react-router-dom";

const EditUrlPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [isPasswordProtected, setIsPasswordProtected] = useState(false);
  const [wasProtected, setWasProtected] = useState(false);
  const [isWantChangePassword, setIsWantChangePassword] = useState(false);
  const [isloading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    originalUrl: "",
    shortcode: "",
    title: "",
    password: "",
    newpassword: "",
  });

  useEffect(() => {
    const fetchUrl = async () => {
      try {
        const res = await api.get(`/url/id/${id}`);
        const { originalUrl, shortcode, title, isProtected } = res.data?.url;
        setFormData((prev) => ({
          ...prev,
          originalUrl: originalUrl || "",
          shortcode: shortcode || "",
          title: title || "",
        }));
        setIsPasswordProtected(!!isProtected);
        setWasProtected(!!isProtected);
      } catch (error) {
        toast.error(error.response?.data?.message || "Something went wrong");
      }
    };
    fetchUrl();
  }, [id]);

  const handleInputChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePasswordProtectionToggle = () => {
    setIsPasswordProtected((prev) => !prev);
    setIsWantChangePassword(false);
  };

  const handlePasswordChangeToggle = () => {
    setIsWantChangePassword((prev) => !prev);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      originalUrl: formData.originalUrl,
      title: formData.title,
      isProtected: isPasswordProtected,
    };

    if (wasProtected || isPasswordProtected) {
      if (!formData.password) {
        return toast.error("Password is required");
      }
      payload.password = formData.password;
    }

    if (!wasProtected && isPasswordProtected && formData.password.length !== 8) {
      return toast.error("password must be 8 character");
    }

    if (wasProtected && isPasswordProtected && isWantChangePassword) {
      if (formData.newpassword.length !== 8) {
        return toast.error("new password must be 8 character");
      }
      payload.newpassword = formData.newpassword;
    }

    setLoading(true);
    try {
      const res = await api.patch(`/url/id/${id}`, payload);
      toast.success(res.data?.message || "URL updated");
      setWasProtected(isPasswordProtected);
      setIsWantChangePassword(false);
      setFormData((prev) => ({ ...prev, password: "", newpassword: "" }));
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    {isloading ? <Loader/>:<div className={style.BigContainer}>
      <div className={style.Container}>
        <div className={style.textcontainer}>
          <h3 className={style.textcontainerh1}>
            Edit <span className={style.Account}>Short URL</span>
          </h3>

          <div className={style.message}>
            <form className={style.Form} onSubmit={handleSubmit}>
              <p>Update your link details</p>

              <div className={style.InputField}>
                <label>Original URL</label>
                <input
                  className={style.FormInput}
                  name="originalUrl"
                  type="text"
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
                  required
                  value={formData.title}
                  onChange={handleInputChange}
                />
              </div>

              <div className={style.checkeBoxContainer}>
                <label>URL is Protected</label>
                <input
                  className={style.checkBoxInput}
                  type="checkbox"
                  checked={isPasswordProtected}
                  onChange={handlePasswordProtectionToggle}
                />
              </div>

              {(wasProtected || isPasswordProtected) && (
                <div className={style.InputField}>
                  <label>{wasProtected ? "Current Password" : "Set Password"}</label>
                  <input
                    type="password"
                    className={style.FormInput}
                    name="password"
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                </div>
              )}

              {wasProtected && isPasswordProtected && (
                <div className={style.checkeBoxContainer}>
                  <label>Change Password</label>
                  <input
                    className={style.checkBoxInput}
                    type="checkbox"
                    checked={isWantChangePassword}
                    onChange={handlePasswordChangeToggle}
                  />
                </div>
              )}

              {isWantChangePassword && (
                <div className={style.InputField}>
                  <label>New Password</label>
                  <input
                    type="password"
                    className={style.FormInput}
                    name="newpassword"
                    required
                    value={formData.newpassword}
                    onChange={handleInputChange}
                  />
                </div>
              )}

              <button type="submit" className={style.btn} disabled={isloading}>
                Update URL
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
    </div>}
    </>
  );
};

export default EditUrlPage;